'use strict';
// VexBeat hosted backend — Node.js (no Electron). Serves the mobile web app + /m/api/*.
// Deploy to Render/VPS: `node server.js`. Requires DATABASE_URL (or the default cloud DB in cloud.js).
const path = require('path');
const fs = require('fs');
const http = require('http');
const crypto = require('crypto');
const os = require('os');
const cloud = (() => { try { return require('./cloud'); } catch { return null; } })();

const APP_NAME = 'VexBeat';
const APP_VERSION = '2.1.0';
const DATA_DIR = process.env.VEXBEAT_DATA_DIR || path.join(os.tmpdir(), 'vexbeat-server');
try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch {}

/* ---- benign desktop stubs so shared functions do not need guarding ---- */
let mainWindow = null;
let CONTROL_PORT = 5199;
const dialog = { showOpenDialog: async () => ({ canceled: true, filePaths: [] }) };
const shell = { openExternal: async () => {} };

/* ---- keys / caches (shared with search code) ---- */
function readJsonFile(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
}
let apiKeys = readJsonFile(path.join(DATA_DIR, 'api-keys.json'), {});
if (!apiKeys || typeof apiKeys !== 'object') apiKeys = {};
try {
  const envKeys = JSON.parse(process.env.VEXBEAT_API_KEYS || '{}');
  for (const k of ['jamendo', 'oanor']) if (envKeys[k]) apiKeys[k] = String(envKeys[k]);
} catch {}
for (const k of ['jamendo', 'oanor']) if (typeof apiKeys[k] !== 'string') apiKeys[k] = '';
let apiStatusCache = null;
let library = { liked: [], playlists: [], recent: [], localFolders: [], localTracks: [], searchHistory: [] };
let appPrefs = {};

/* ---- auth/session helpers (desktop-equivalent versions, backed by cloud) ---- */
const mobileSessions = new Map();
function isPlusUser(user) { return Boolean(user && (user.plan === 'plus' || user.plan === 'pro')); }
async function ensureAdminFlag(user) {
  if (!user) return;
  const ADMIN_LOGINS = String(process.env.VEXBEAT_ADMIN_LOGINS || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
  const ADMIN_EMAILS = String(process.env.VEXBEAT_ADMIN_EMAILS || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
  const name = String(user.name || '').trim().toLowerCase();
  const email = String(user.email || '').trim().toLowerCase();
  const isAdmin = user.isAdmin === true || ADMIN_LOGINS.includes(name) || (Boolean(email) && ADMIN_EMAILS.includes(email));
  if (isAdmin && user.isAdmin !== true) { user.isAdmin = true; if (cloud) { try { await cloud.updateUser(user.id, { isAdmin: true }); } catch {} } }
}
async function ensureMobileUserCloud() {}
function upsertLocalCloudUser(u) { return u; }
function saveUsers() {}
async function hydrateCloudForUser() {}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => { raw += chunk; if (raw.length > 200000) reject(new Error('payload too large')); });
    req.on('end', () => { if (!raw.trim()) return resolve({}); try { resolve(JSON.parse(raw)); } catch { reject(new Error('bad json')); } });
    req.on('error', reject);
  });
}

/* ==== provider + search/wave code extracted from main.js ====
/* -- utilities -- */
function normalizeJamendoTrack(t) {
  if (!t || !t.id) return null;
  return {
    id: `jamendo:${t.id}`,
    source: 'jamendo',
    sourceId: String(t.id),
    title: String(t.name || 'Без названия'),
    artist: String(t.artist_name || 'Неизвестный исполнитель'),
    album: String(t.album_name || ''),
    durationSec: Number(t.duration) || 0,
    previewUrl: String(t.audio || t.audiodownload || ''),
    cover: String(t.image || t.album_image || ''),
    link: String(t.shareurl || t.audiodownload || ''),
    preview: false,
    explicit: false,
  };
}

function parseDurationValue(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.round(value);
  const s = String(value || '').trim();
  if (!s) return 0;
  if (/^\d+(\.\d+)?$/.test(s)) return Math.round(Number(s));
  const parts = s.split(':').map((x) => Number(x) || 0);
  if (parts.length === 2) return Math.round(parts[0] * 60 + parts[1]);
  if (parts.length === 3) return Math.round(parts[0] * 3600 + parts[1] * 60 + parts[2]);
  return 0;
}

async function archiveDocToTrack(doc) {
  try {
    const identifier = String((doc && doc.identifier) || '');
    if (!identifier) return null;
    const meta = await fetchJson(`https://archive.org/metadata/${encodeURIComponent(identifier)}`, 8000);
    const files = (meta.files || []).filter((f) => f && f.name && /\.(mp3|ogg|m4a|flac|opus)$/i.test(f.name) && !/spectrogram|waveform|sample/i.test(f.name));
    if (!files.length) return null;
    const mp3s = files.filter((f) => /\.mp3$/i.test(f.name));
    const file = (mp3s.length ? mp3s : files).sort((a, b) => Number(a.size || 0) - Number(b.size || 0))[0];
    const encodedPath = String(file.name).split('/').map(encodeURIComponent).join('/');
    const audioUrl = `https://archive.org/download/${encodeURIComponent(identifier)}/${encodedPath}`;
    const creator = Array.isArray(doc.creator) ? doc.creator[0] : doc.creator;
    const rawTitle = String(doc.title || file.title || file.name || 'Без названия');
    return {
      id: `archive:${identifier}:${file.name}`,
      source: 'archive',
      sourceId: `${identifier}/${file.name}`,
      title: rawTitle.replace(/\.[a-z0-9]{2,5}$/i, '').slice(0, 140),
      artist: String(creator || meta.metadata?.creator || 'Internet Archive').slice(0, 120),
      album: 'Internet Archive',
      durationSec: parseDurationValue(file.length || meta.metadata?.length),
      previewUrl: audioUrl,
      cover: '',
      link: `https://archive.org/details/${identifier}`,
      preview: false,
      explicit: false,
    };
  } catch {
    return null;
  }
}

async function searchArchive(query) {
  const q = `(${query}) AND mediatype:audio`;
  const url = `https://archive.org/advancedsearch.php?q=${encodeURIComponent(q)}&fl[]=identifier&fl[]=title&fl[]=creator&rows=5&page=1&output=json`;
  const data = await fetchJson(url, 14000);
  const docs = (data.response && data.response.docs) || [];
  const out = await Promise.all(docs.slice(0, 4).map((d) => archiveDocToTrack(d)));
  return out.filter((t) => t && t.previewUrl);
}

async function searchJamendo(query) {
  if (!apiKeys.jamendo) return [];
  const url = `https://api.jamendo.com/v3.0/tracks/?client_id=${encodeURIComponent(apiKeys.jamendo)}&format=json&limit=25&search=${encodeURIComponent(query)}&audioformat=mp32&include=musicinfo`;
  const data = await fetchJson(url, 12000);
  if (data && data.headers && Number(data.headers.code) !== 0) {
    throw new Error(data.headers.error_message || 'Jamendo error');
  }
  return (data.results || []).map(normalizeJamendoTrack).filter((t) => t && t.previewUrl);
}

function cleanTrack(track) {
  if (!track || typeof track !== 'object') return null;
  const out = { ...track };
  delete out.url;
  return out;
}


function hydrateTrack(track) {
  if (!track) return track;
  if (track.cover && /i1\.sndcdn\.com/i.test(String(track.cover))) track = { ...track, cover: fixSoundCloudImage(track.cover) };
  if (track.source === 'local' && track.localPath && typeof localUrl === 'function') {
    return { ...track, url: localUrl(track.localPath), preview: false };
  }
  const stream = track.streamUrl || '';
  if ((track.source === 'zade' || track.source === 'saya' || track.source === 'audius') && stream) {
    return { ...track, url: stream, preview: track.source === 'saya' ? Boolean(track.preview) : false };
  }
  if (stream && !track.previewUrl) {
    return { ...track, url: stream };
  }
  return { ...track };
}

function hydrateList(list) {
  return (list || []).map(hydrateTrack);
}

function hydratedPlaylists() {
  return library.playlists.map((p) => ({ ...p, tracks: hydrateList(p.tracks) }));
}

function libraryForRenderer() {
  return {
    liked: hydrateList(library.liked),
    playlists: hydratedPlaylists(),
    recent: hydrateList(library.recent),
    localFolders: [...library.localFolders],
    localTracks: hydrateList(library.localTracks),
    searchHistory: [...library.searchHistory],
  };
}

const MIME_BY_EXT = {
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/aac',
  '.flac': 'audio/flac',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.opus': 'audio/ogg',
};

async function fetchJson(url, timeoutMs = 12000, extraHeaders = null) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'VexBeat/1.0 (Windows desktop music player)',
        ...(extraHeaders || {}),
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data && data.error) {
      const msg = typeof data.error === 'string' ? data.error : data.error.message || JSON.stringify(data.error);
      throw new Error(msg);
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

function normalizeDeezerTrack(t) {
  if (!t || !t.id) return null;
  return {
    id: `deezer:${t.id}`,
    source: 'deezer',
    sourceId: String(t.id),
    title: String(t.title_short || t.title || 'Без названия'),
    artist: String((t.artist && t.artist.name) || 'Неизвестный исполнитель'),
    album: String((t.album && t.album.title) || ''),
    durationSec: Number(t.duration) || 0,
    previewUrl: String(t.preview || ''),
    cover: String(
      (t.album &&
        (t.album.cover_xl || t.album.cover_big || t.album.cover_medium || t.album.cover)) ||
        ''
    ),
    link: String(t.link || ''),
    preview: true,
    explicit: Boolean(t.explicit_lyrics),
  };
}

function normalizeItunesTrack(r) {
  if (!r || !r.trackId) return null;
  const cover = String(r.artworkUrl100 || r.artworkUrl60 || '').replace(
    /\/\d+x\d+bb\.(jpg|png)$/i,
    '/600x600bb.$1'
  );
  return {
    id: `itunes:${r.trackId}`,
    source: 'itunes',
    sourceId: String(r.trackId),
    title: String(r.trackName || 'Без названия'),
    artist: String(r.artistName || 'Неизвестный исполнитель'),
    album: String(r.collectionName || ''),
    durationSec: Math.round((Number(r.trackTimeMillis) || 0) / 1000),
    previewUrl: String(r.previewUrl || ''),
    cover,
    link: String(r.trackViewUrl || r.collectionViewUrl || ''),
    preview: true,
    explicit: r.trackExplicitness === 'explicit',
  };
}

function normalizeDeezerArtist(a) {
  if (!a || !a.id) return null;
  return {
    id: `deezer-artist:${a.id}`,
    name: String(a.name || 'Артист'),
    picture: String(a.picture_xl || a.picture_big || a.picture_medium || a.picture || ''),
    link: String(a.link || ''),
  };
}


/* -- deezer/itunes/saya/zade/soundcloud/audius -- */
async function searchDeezer(query) {
  const url = `https://api.deezer.com/search?q=${encodeURIComponent(query)}&limit=30`;
  const data = await fetchJson(url);
  return (data.data || []).map(normalizeDeezerTrack).filter(Boolean);
}

async function searchItunes(query) {
  let url = `https://itunes.apple.com/search?term=${encodeURIComponent(
    query
  )}&media=music&entity=song&limit=25&country=RU`;
  let data = await fetchJson(url);
  if (!data.results || !data.results.length) {
    url = `https://itunes.apple.com/search?term=${encodeURIComponent(
      query
    )}&media=music&entity=song&limit=25`;
    data = await fetchJson(url);
  }
  return (data.results || []).map(normalizeItunesTrack).filter(Boolean);
}

function dedupeTracks(tracks) {
  const seen = new Map();
  const out = [];
  for (const t of tracks) {
    const key = `${String(t.title || '')
      .toLowerCase()
      .replace(/[^a-zа-яё0-9]/gi, '')}|${String(t.artist || '')
      .toLowerCase()
      .replace(/[^a-zа-яё0-9]/gi, '')}`;
    if (seen.has(key)) {
      const idx = seen.get(key);
      if (out[idx] && out[idx].preview && t && !t.preview) out[idx] = t;
      continue;
    }
    seen.set(key, out.length);
    out.push(t);
  }
  return out;
}

const SAYA_BASE = 'https://sayamusicapi.sayaproject-mailflow.workers.dev';
const ZADE_BASE = 'https://zade-music-api-dun.vercel.app';

function normalizeSayaTrack(item, idx) {
  if (!item) return null;
  const title = String(item.title || item.trackName || item.name || '').trim();
  const artist = String(item.artist || item.artistName || item.singers || '').trim();
  if (!title || !artist) return null;
  const id = item.id || item.previewUrl || item.url || `saya-${idx}-${title}`;
  return {
    id: `saya:${id}`,
    source: 'saya',
    sourceId: String(id),
    title,
    artist,
    album: String(item.album || item.albumName || ''),
    durationSec: Number(item.durationSeconds || item.duration) || 0,
    cover: item.artworkUrl || item.image || item.cover || '',
    previewUrl: item.previewUrl || '',
    streamUrl: item.streamUrl || '',
    link: item.url || item.officialUrl || item.link || '',
    preview: true,
    explicit: Boolean(item.explicit),
    bitrate: 0,
  };
}

async function searchSaya(query) {
  if (apiKeys && apiKeys.offline) return [];
  const url = `${SAYA_BASE}/v1/search/tracks?q=${encodeURIComponent(query)}&limit=20`;
  const data = await fetchJson(url, 12000);
  const merged = (data && data.data && Array.isArray(data.data.merged)) ? data.data.merged : [];
  return merged.map(normalizeSayaTrack).filter(Boolean).slice(0, 20);
}

function normalizeZadeTrack(item, idx) {
  if (!item) return null;
  const title = String(item.title || '').trim();
  const artist = String(item.artist || '').trim();
  if (!title || !artist) return null;
  const durStr = String(item.duration || '0:00');
  const parts = durStr.split(':').map(Number);
  const dur = parts.length === 2 ? parts[0] * 60 + parts[1] : 0;
  const id = item.id || `zade-${idx}-${title}`;
  return {
    id: `zade:${id}`,
    source: 'zade',
    sourceId: String(id),
    title,
    artist,
    album: String(item.album || ''),
    durationSec: dur,
    cover: item.image || '',
    previewUrl: item.stream_url || '',
    streamUrl: item.stream_url || '',
    link: item.url || '',
    preview: false,
    explicit: false,
    bitrate: 320,
  };
}

async function searchZade(query) {
  const url = `${ZADE_BASE}/api/search?q=${encodeURIComponent(query)}&limit=20`;
  const data = await fetchJson(url, 9000);
  const list = Array.isArray(data) ? data : (data && Array.isArray(data.data) ? data.data : []);
  return list.map(normalizeZadeTrack).filter(Boolean).slice(0, 20);
}

const OANOR_BASE = 'https://api.oanor.com/soundcloud-api';
const SC_API_BASE = 'https://api-v2.soundcloud.com';
const SC_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';
const SC_CLIENT_ID_FALLBACK = 'KKzJxmw11tYpCs6T24P4uUYhqmjalG6M';
let scClientId = { value: '', at: 0 };

async function getSoundCloudClientId(force = false) {
  if (!force && scClientId.value && Date.now() - scClientId.at < 4 * 60 * 60 * 1000) return scClientId.value;
  try {
    const ctrl = new AbortController();
    const tm = setTimeout(() => ctrl.abort(), 8000);
    try {
      const res = await fetch('https://m.soundcloud.com/', { signal: ctrl.signal, headers: { 'User-Agent': SC_UA, Accept: 'text/html,application/xhtml+xml' } });
      if (res.ok) {
        const html = await res.text();
        const m = html.match(/"clientId":"([A-Za-z0-9_-]{16,64})"/);
        if (m && m[1]) {
          scClientId = { value: m[1], at: Date.now() };
          return m[1];
        }
      }
    } finally {
      clearTimeout(tm);
    }
  } catch {}
  if (scClientId.value) return scClientId.value;
  return SC_CLIENT_ID_FALLBACK;
}

async function scApiJson(pathWithQuery, retry = false) {
  const cid = await getSoundCloudClientId(retry);
  const url = `${SC_API_BASE}${pathWithQuery}${pathWithQuery.includes('?') ? '&' : '?'}client_id=${encodeURIComponent(cid)}`;
  const ctrl = new AbortController();
  const tm = setTimeout(() => ctrl.abort(), 12000);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/json', 'User-Agent': SC_UA } });
    if ((res.status === 401 || res.status === 403) && !retry) return scApiJson(pathWithQuery, true);
    if (!res.ok) throw new Error(`SoundCloud HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(tm);
  }
}

async function scResolveTranscoding(transcoding, trackAuth) {
  const cid = await getSoundCloudClientId();
  const u = new URL(transcoding.url);
  u.searchParams.set('client_id', cid);
  if (trackAuth) u.searchParams.set('track_authorization', trackAuth);
  const ctrl = new AbortController();
  const tm = setTimeout(() => ctrl.abort(), 12000);
  try {
    const res = await fetch(u.toString(), { signal: ctrl.signal, headers: { Accept: 'application/json', 'User-Agent': SC_UA } });
    if (!res.ok) throw new Error(`SoundCloud stream HTTP ${res.status}`);
    const data = await res.json();
    return data && data.url ? String(data.url) : '';
  } finally {
    clearTimeout(tm);
  }
}

function fixSoundCloudImage(url) {
  const s = String(url || '');
  if (!s) return '';
  return s.replace(/^(https?:\/\/)i1\.sndcdn\.com\//i, '$1i2.sndcdn.com/');
}

function normalizeSoundCloudTrack(t) {
  if (!t || !t.id) return null;
  const title = String(t.title || '').trim();
  if (!title) return null;
  const artistRaw = t.artist && typeof t.artist === 'object' ? t.artist.username || t.artist.name : t.artist;
  const artist = String(artistRaw || (t.user && t.user.username) || 'SoundCloud').trim() || 'SoundCloud';
  const durMs = Number(t.full_duration || t.duration_ms || t.duration || 0);
  const art = String(t.artwork_url || (t.user && t.user.avatar_url) || '');
  const album = (t.publisher_metadata && t.publisher_metadata.album_title) || t.label_name || '';
  return {
    id: `soundcloud:${t.id}`,
    source: 'soundcloud',
    sourceId: String(t.id),
    title,
    artist,
    album: String(album || ''),
    durationSec: durMs > 0 ? Math.round(durMs / 1000) : 0,
    previewUrl: '',
    streamUrl: '',
    cover: art ? fixSoundCloudImage(art.replace('-large', '-t500x500')) : '',
    link: String(t.permalink_url || ''),
    preview: false,
    explicit: false,
    bitrate: 0,
  };
}

function soundCloudTrackPlayable(t) {
  if (!t) return false;
  if (t.policy && (t.policy === 'SNIP' || t.policy === 'BLOCK')) return false;
  if (t.streamable === false) return false;
  const trs = (t.media && Array.isArray(t.media.transcodings) ? t.media.transcodings : []);
  return trs.some((tr) => tr && tr.snipped !== true && tr.format && (tr.format.protocol === 'progressive' || tr.format.protocol === 'hls'));
}

async function hydrateSoundCloudTracks(ids) {
  const clean = (ids || []).map((x) => String(x || '').replace(/[^0-9]/g, '')).filter(Boolean).slice(0, 50);
  const map = new Map();
  if (!clean.length) return map;
  const data = await scApiJson(`/tracks?ids=${encodeURIComponent(clean.join(','))}`);
  if (Array.isArray(data)) {
    for (const t of data) {
      if (t && t.id != null) map.set(String(t.id), t);
    }
  }
  return map;
}

function isSoundCloudRestricted(t) {
  return Boolean(t && t.policy && (t.policy === 'SNIP' || t.policy === 'BLOCK'));
}

async function searchSoundCloud(query, limit = 25) {
  let lastErr = null;
  const tracks = [];
  const censored = [];
  if (apiKeys.oanor) {
    try {
      const url = `${OANOR_BASE}/v1/search/tracks?q=${encodeURIComponent(query)}&limit=${limit}`;
      const data = await fetchJson(url, 12000, { 'x-oanor-key': apiKeys.oanor, 'User-Agent': SC_UA });
      const list = data && data.data && Array.isArray(data.data.tracks) ? data.data.tracks : [];
      if (list.length) {
        let hydrated = new Map();
        try { hydrated = await hydrateSoundCloudTracks(list.map((t) => t && t.id)); } catch {}
        for (const item of list) {
          const v2 = hydrated.get(String(item && item.id));
          if (v2) {
            if (soundCloudTrackPlayable(v2)) {
              const tr = normalizeSoundCloudTrack(v2);
              if (tr) tracks.push(tr);
            } else if (isSoundCloudRestricted(v2)) {
              const tr = normalizeSoundCloudTrack(v2);
              if (tr) { tr.censored = true; censored.push(tr); }
            }
          } else {
            const tr = normalizeSoundCloudTrack(item);
            if (tr) tracks.push(tr);
          }
        }
        if (tracks.length || hydrated.size) return { tracks, censored };
      }
    } catch (e) {
      lastErr = e;
    }
  }
  try {
    const data = await scApiJson(`/search/tracks?q=${encodeURIComponent(query)}&limit=${limit}`);
    const col = data && Array.isArray(data.collection) ? data.collection : [];
    for (const t of col) {
      if (soundCloudTrackPlayable(t)) {
        const tr = normalizeSoundCloudTrack(t);
        if (tr) tracks.push(tr);
      } else if (isSoundCloudRestricted(t)) {
        const tr = normalizeSoundCloudTrack(t);
        if (tr) { tr.censored = true; censored.push(tr); }
      }
    }
    if (tracks.length) return { tracks, censored };
  } catch (e) {
    lastErr = e;
  }
  if (lastErr) throw lastErr;
  return { tracks, censored };
}

async function resolveSoundCloudTrack(track) {
  const id = String(track.sourceId || '').replace(/^soundcloud:/, '').replace(/[^0-9]/g, '');
  if (!id) return null;
  const info = await scApiJson(`/tracks/${encodeURIComponent(id)}`);
  if (!info || !info.id) throw new Error('SoundCloud: трек не найден');
  if (info.policy && (info.policy === 'SNIP' || info.policy === 'BLOCK')) throw new Error('SoundCloud: доступен только 30-секундный фрагмент');
  if (info.streamable === false) throw new Error('SoundCloud: трек недоступен для прослушивания');
  const transcodings = (info.media && Array.isArray(info.media.transcodings) ? info.media.transcodings : []).filter((tr) => tr && tr.snipped !== true);
  const progressive = transcodings.find((tr) => {
    const f = (tr && tr.format) || {};
    return f.protocol === 'progressive' && /mpeg|mp3/i.test(String(f.mime_type || ''));
  });
  const hls =
    transcodings.find((tr) => tr && tr.preset === 'aac_160k') ||
    transcodings.find((tr) => tr && tr.format && tr.format.protocol === 'hls' && /mp4|aac/i.test(String(tr.format.mime_type || ''))) ||
    transcodings.find((tr) => tr && tr.format && tr.format.protocol === 'hls');
  const chosen = progressive || hls;
  if (!chosen) throw new Error('SoundCloud: нет доступного потока');
  const finalUrl = await scResolveTranscoding(chosen, info.track_authorization || '');
  if (!finalUrl) throw new Error('SoundCloud: поток недоступен');
  const isProg = Boolean(progressive && chosen === progressive);
  const durMs = Number(info.full_duration || info.duration || 0);
  const art = info.artwork_url ? fixSoundCloudImage(String(info.artwork_url).replace('-large', '-t500x500')) : '';
  return cleanTrack({
    ...track,
    title: track.title || String(info.title || ''),
    artist: track.artist || String((info.user && info.user.username) || ''),
    durationSec: durMs > 0 ? Math.round(durMs / 1000) : Number(track.durationSec) || 0,
    cover: track.cover || art,
    link: info.permalink_url || track.link || '',
    streamUrl: isProg ? finalUrl : '',
    previewUrl: isProg ? finalUrl : '',
    hlsUrl: isProg ? '' : finalUrl,
    preview: false,
    bitrate: isProg ? 128 : 160,
  });
}

const uncensorCache = new Map();

function matchNorm(s) {
  return String(s || '').toLowerCase().replace(/[^a-zа-яё0-9]/gi, '');
}

// Антицензура: SoundCloud-треки с policy SNIP/BLOCK (только 30-секундный фрагмент)
// ищем полной версией в Zade по «исполнитель + название» с проверкой совпадения.
// Для Plus — «полное снятие цензуры»: мягче порог совпадения и фолбэк-поиск по одному названию.
async function findFullVersionViaZade(c, opts = {}) {
  const plus = Boolean(opts && opts.plus);
  const cacheKey = `${matchNorm(c.title)}|${matchNorm(c.artist)}|${plus ? 'plus' : 'free'}`;
  if (!matchNorm(c.title) && !matchNorm(c.artist)) return null;
  if (uncensorCache.has(cacheKey)) {
    const cached = uncensorCache.get(cacheKey);
    return cached ? { ...cached } : null;
  }
  const ct = matchNorm(c.title);
  const ca = matchNorm(c.artist);
  const pickBest = (list) => {
    let best = null;
    let bestScore = 0;
    for (const t of list) {
      const tt = matchNorm(t.title);
      const ta = matchNorm(t.artist);
      if (!tt || !t.streamUrl) continue;
      let score = 0;
      if (tt === ct) score += 5;
      else if (ct && (tt.includes(ct) || ct.includes(tt))) score += 3;
      if (ca && ta && (ta === ca || ta.includes(ca) || ca.includes(ta))) score += 4;
      if (c.durationSec && t.durationSec) {
        const diff = Math.abs(t.durationSec - c.durationSec);
        if (diff <= 8) score += 2;
        else if (diff <= 25) score += 1;
      }
      if (score > bestScore) {
        bestScore = score;
        best = t;
      }
    }
    return { best, bestScore };
  };
  const searchZadeList = async (q, limit) => {
    const data = await fetchJson(`${ZADE_BASE}/api/search?q=${encodeURIComponent(q)}&limit=${limit}`, 8000);
    return (Array.isArray(data) ? data : (data && Array.isArray(data.data) ? data.data : []))
      .map(normalizeZadeTrack)
      .filter(Boolean);
  };
  let found = null;
  try {
    const q = `${c.artist || ''} ${c.title || ''}`.trim().slice(0, 110);
    const list = await searchZadeList(q, plus ? 20 : 10);
    const r = pickBest(list);
    if (r.best && r.bestScore >= (plus ? 5 : 7)) {
      found = { ...r.best, uncensored: true };
    } else if (plus && ct) {
      try {
        const list2 = await searchZadeList(String(c.title || '').trim().slice(0, 100), 20);
        const r2 = pickBest(list2);
        if (r2.best && r2.bestScore >= 5) found = { ...r2.best, uncensored: true };
      } catch {}
    }
  } catch {}
  uncensorCache.set(cacheKey, found);
  if (uncensorCache.size > 600) uncensorCache.delete(uncensorCache.keys().next().value);
  return found ? { ...found } : null;
}

async function checkSoundCloud() {
  try {
    const data = await scApiJson('/search/tracks?q=test&limit=1');
    return Boolean(data && Array.isArray(data.collection));
  } catch {
    return false;
  }
}

const AUDIUS_APPS = ['https://audius-discovery-1.cultur3stake.com', 'https://discoveryprovider.audius.co', 'https://api.audius.co'];
let audiusBase = null;

async function searchAudius(query) {
  const host = audiusBase || AUDIUS_APPS[0];
  const url = `${host}/v1/tracks/search?query=${encodeURIComponent(query)}&limit=15&app_name=VexBeat`;
  let data;
  try {
    data = await fetchJson(url, 8000);
  } catch (e) {
    for (const alt of AUDIUS_APPS) {
      if (alt === host) continue;
      try { data = await fetchJson(`${alt}/v1/tracks/search?query=${encodeURIComponent(query)}&limit=15&app_name=VexBeat`, 8000); audiusBase = alt; break; } catch {}
    }
    if (!data) return [];
  }
  const list = (data && Array.isArray(data.data)) ? data.data : [];
  return list.map((item, idx) => {
    if (!item || !item.title) return null;
    const user = item.user || {};
    const art = item.artwork || {};
    const id = item.id || `audius-${idx}`;
    const stream = item.stream_url || `${host}/v1/tracks/${encodeURIComponent(id)}/stream?app_name=VexBeat`;
    return {
      id: `audius:${id}`,
      source: 'audius',
      sourceId: String(id),
      title: String(item.title || '').trim(),
      artist: String(user.name || 'Audius').trim(),
      album: String(item.album || ''),
      durationSec: Number(item.duration) || 0,
      cover: art['480x480'] || art['150x150'] || '',
      previewUrl: '',
      streamUrl: stream,
      link: `https://audius.co/${String(user.handle || '').replace(/^@/, '')}`,
      preview: false,
      explicit: Boolean(item.is_streamable === false),
      bitrate: 0,
    };
  }).filter(Boolean);
}

const searchCache = new Map();

function searchNorm(s) {
  return String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9]+/g, ' ').trim();
}

function latinToCyr(text) {
  let s = String(text || '').toLowerCase();
  const pairs = [
    ['shch', 'щ'], ['sch', 'щ'], ['yo', 'ё'], ['zh', 'ж'], ['kh', 'х'], ['ts', 'ц'], ['ch', 'ч'], ['sh', 'ш'],
    ['ya', 'я'], ['yu', 'ю'],
  ];
  for (const [l, c] of pairs) s = s.split(l).join(c);
  const chars = { a: 'а', b: 'б', c: 'к', d: 'д', e: 'е', f: 'ф', g: 'г', h: 'х', i: 'и', j: 'дж', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', q: 'к', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', w: 'в', x: 'кс', y: 'и', z: 'з' };
  return s.replace(/[a-z]/g, (ch) => chars[ch] || ch);
}

function searchRelevance(query, t) {
  const q = searchNorm(query);
  if (!q) return 0;
  const qc = searchNorm(latinToCyr(q));
  const title = searchNorm(t.title);
  const artist = searchNorm(t.artist);
  const titleC = searchNorm(latinToCyr(title));
  const artistC = searchNorm(latinToCyr(artist));
  const hay = artist + ' ' + title;
  const hayC = artistC + ' ' + titleC;
  let score = 0;
  for (const needle of [q, qc]) {
    if (!needle) continue;
    if (artist === needle || artistC === needle) score = Math.max(score, 10);
    if (hay.includes(needle) || hayC.includes(needle)) score = Math.max(score, 7);
    const toks = needle.split(' ').filter((x) => x.length >= 3);
    if (toks.length) {
      let hit = 0;
      for (const tk of toks) if (hay.includes(tk) || hayC.includes(tk)) hit++;
      if (hit) score = Math.max(score, 2 + Math.round((4 * hit) / toks.length));
    }
  }
  return score;
}

async function handleSearch(rawQuery, opts = {}) {
  const plus = Boolean(opts && opts.plus);
  const query = String(rawQuery || '').trim().slice(0, 120);
  if (!query) return { query: '', tracks: [], sources: {} };
  const key = query.toLowerCase() + (plus ? '|plus' : '');
  const cached = searchCache.get(key);
  if (cached && Date.now() - cached.at < 5 * 60 * 1000) return cached.value;
  const [jRes, aRes, zRes, auRes, scRes] = await Promise.allSettled([searchJamendo(query), searchArchive(query), searchZade(query), searchAudius(query), searchSoundCloud(query, 40)]);
  const jamendo = jRes.status === 'fulfilled' ? jRes.value : [];
  const archive = aRes.status === 'fulfilled' ? aRes.value : [];
  const zade = zRes.status === 'fulfilled' ? zRes.value : [];
  const audius = auRes.status === 'fulfilled' ? auRes.value : [];
  const scValue = scRes.status === 'fulfilled' && scRes.value ? scRes.value : { tracks: [], censored: [] };
  const soundcloud = Array.isArray(scValue.tracks) ? scValue.tracks : [];
  const scCensored = Array.isArray(scValue.censored) ? scValue.censored : [];
  let uncensored = [];
  if (scCensored.length) {
    try {
      const have = new Set(
        [...soundcloud, ...zade, ...jamendo, ...audius, ...archive].map((t) => `${matchNorm(t.title)}|${matchNorm(t.artist)}`)
      );
      const uncensorLimit = plus ? 30 : 8;
      const found = await Promise.all(
        scCensored.slice(0, uncensorLimit).map(async (c) => {
          const k = `${matchNorm(c.title)}|${matchNorm(c.artist)}`;
          if (have.has(k)) return null;
          have.add(k);
          return findFullVersionViaZade(c, { plus });
        })
      );
      uncensored = found.filter(Boolean);
    } catch {}
  }
  const mergedTracks = dedupeTracks([...soundcloud, ...uncensored, ...zade, ...jamendo, ...archive, ...audius]).filter((t) => t && !t.preview);
  const scored = mergedTracks.map((t, i) => ({ t, i, s: searchRelevance(query, t) }));
  scored.sort((a, b) => (b.s - a.s) || (a.i - b.i));
  const relevant = scored.filter((x) => x.s > 0).map((x) => x.t);
  const tracks = relevant.length >= 5 ? relevant : scored.map((x) => x.t);
  const value = {
    query,
    tracks,
    sources: {
      soundcloud: {
        ok: scRes.status === 'fulfilled',
        count: soundcloud.length,
        censored: scCensored.length,
        uncensored: uncensored.length,
        uncensorFull: plus,
        error: '',
      },
      zade: {
        ok: zRes.status === 'fulfilled',
        count: zade.length,
        error: '',
      },
      jamendo: {
        ok: jRes.status === 'fulfilled',
        count: jamendo.length,
        error: '',
      },
      archive: {
        ok: aRes.status === 'fulfilled',
        count: archive.length,
        error: '',
      },
      audius: {
        ok: auRes.status === 'fulfilled',
        count: audius.length,
        error: '',
      },
    },
  };
  if (tracks.length) searchCache.set(key, { at: Date.now(), value });
  return value;
}

async function handleHome() {
  let chartTracks = [];
  let chartArtists = [];
  let error = '';
  const [tracksRes, artistsRes] = await Promise.allSettled([
    fetchJson('https://api.deezer.com/chart/0/tracks?limit=30'),
    fetchJson('https://api.deezer.com/chart/0/artists?limit=14'),
  ]);
  if (tracksRes.status === 'fulfilled') {
    chartTracks = (tracksRes.value.data || []).map(normalizeDeezerTrack).filter((t) => t && !t.preview);
  } else {
    error = 'Не удалось загрузить чарт';
  }
  if (artistsRes.status === 'fulfilled') {
    chartArtists = (artistsRes.value.data || []).map(normalizeDeezerArtist).filter(Boolean);
  }
  if (!chartTracks.length) {
    try {
      const fallback = await handleSearch('популярная музыка', { plus: isPlusUser(getCurrentUser()) });
      chartTracks = fallback.tracks.slice(0, 30);
    } catch {}
  }
  return { chartTracks, chartArtists, error };
}

function updateTrackEverywhere(fresh) {
  if (!fresh) return;
  let changed = false;
  const patchList = (list) => {
    if (!Array.isArray(list)) return;
    for (let i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === fresh.id) {
        list[i] = { ...list[i], ...fresh };
        changed = true;
      }
    }
  };
  patchList(library.liked);
  patchList(library.recent);
  for (const pl of library.playlists) patchList(pl.tracks);
  if (changed) saveLibrary();
}

async function resolveTrack(rawTrack) {
  const track = cleanTrack(rawTrack);
  if (!track) return null;
  if (track.source === 'local') return typeof localUrl === 'function' ? hydrateTrack(track) : null;
  try {
    if (track.source === 'deezer') {
      const data = await fetchJson(`https://api.deezer.com/track/${encodeURIComponent(track.sourceId)}`);
      const fresh = normalizeDeezerTrack(data);
      if (fresh) {
        const merged = { ...track, ...fresh, title: fresh.title || track.title };
        updateTrackEverywhere(merged);
        return merged;
      }
    }
    if (track.source === 'archive' || track.source === 'zade' || track.source === 'saya' || track.source === 'audius') return hydrateTrack(track);
    if (track.source === 'soundcloud') {
      const resolved = await resolveSoundCloudTrack(track);
      if (resolved) {
        updateTrackEverywhere(resolved);
        return resolved;
      }
    }
    if (track.source === 'jamendo' && apiKeys.jamendo) {
      const data = await fetchJson(
        `https://api.jamendo.com/v3.0/tracks/?client_id=${encodeURIComponent(apiKeys.jamendo)}&format=json&id=${encodeURIComponent(track.sourceId)}&audioformat=mp32`
      );
      const fresh = normalizeJamendoTrack((data.results || [])[0]);
      if (fresh) {
        const merged = { ...track, ...fresh };
        updateTrackEverywhere(merged);
        return merged;
      }
    }
    if (track.source === 'itunes') {
      let data = await fetchJson(
        `https://itunes.apple.com/lookup?id=${encodeURIComponent(track.sourceId)}&country=RU`
      );
      let hit = (data.results || []).find((x) => String(x.trackId) === String(track.sourceId)) || (data.results || [])[0];
      if (!hit) {
        data = await fetchJson(`https://itunes.apple.com/lookup?id=${encodeURIComponent(track.sourceId)}`);
        hit = (data.results || []).find((x) => String(x.trackId) === String(track.sourceId)) || (data.results || [])[0];
      }
      const fresh = normalizeItunesTrack(hit);
      if (fresh) {
        const merged = { ...track, ...fresh };
        updateTrackEverywhere(merged);
        return merged;
      }
    }
  } catch (e) {
    console.warn('[VexBeat] resolve track failed:', track.id, e.message);
  }
  return hydrateTrack(track);
}

const WAVE_TAGS = {
  electronic: ['electronic', 'dance', 'synthwave', 'electro', 'electronic dance'],
  pop: ['pop hits', 'top pop', 'популярная музыка', 'pop 2026'],
  rock: ['rock hits', 'classic rock', 'indie rock', 'rock'],
  hiphop: ['hip hop', 'hip-hop hits', 'trap', 'rap'],
  jazz: ['jazz classics', 'smooth jazz', 'jazz'],
  classical: ['classical music', 'classical piano', 'classical'],
  chill: ['chill music', 'lofi', 'acoustic chill', 'chill'],
  workout: ['workout music', 'gym motivation', 'running music'],
  auto: ['популярная музыка', 'hits', 'pop', 'electronic dance', 'rock hits', 'jazz', 'hip hop'],
};

const WAVE_TAG_QUERIES = {
  bass: ['bass boosted', 'bass remix', 'bass music'],
  remix: ['remix', 'bass remix', 'club remix'],
  slowed: ['slowed reverb', 'slowed and reverb'],
  instrumental: ['instrumental music', 'instrumental beats'],
  phonk: ['phonk', 'drift phonk', 'phonk remix'],
  hardstyle: ['hardstyle', 'hardstyle remix', 'rawstyle'],
  hardcore: ['hardcore techno', 'hardcore remix'],
  rap: ['rap', 'рэп', 'rap remix'],
  techno: ['techno', 'melodic techno', 'techno remix'],
  trance: ['trance', 'vocal trance'],
  house: ['deep house', 'tech house', 'house music'],
  dubstep: ['dubstep', 'dubstep remix', 'brostep'],
  dnb: ['drum and bass', 'dnb', 'liquid drum and bass'],
  electronic: ['electronic music', 'edm', 'electro house'],
  rock: ['rock hits', 'rock', 'alternative rock'],
  jazz: ['jazz', 'smooth jazz'],
  lofi: ['lofi', 'lofi beats', 'lo-fi hip hop'],
  classical: ['classical music', 'classical piano'],
  chill: ['chill music', 'chillout', 'relax music'],
  workout: ['workout music', 'gym music'],
};
const waveRelatedCache = new Map();

function getCurrentUser() {
  return null;
}

async function deezerRelatedArtists(name) {
  const key = String(name || '').trim().toLowerCase();
  if (!key) return [];
  const hit = waveRelatedCache.get(key);
  if (hit && Date.now() - hit.at < 24 * 60 * 60 * 1000) return hit.names;
  let names = [];
  try {
    const s = await fetchJson('https://api.deezer.com/search/artist?q=' + encodeURIComponent(name) + '&limit=1', 8000);
    const art = s && Array.isArray(s.data) && s.data[0] ? s.data[0] : null;
    if (art && art.id) {
      const rel = await fetchJson('https://api.deezer.com/artist/' + encodeURIComponent(art.id) + '/related?limit=8', 8000);
      names = ((rel && rel.data) || [])
        .map((x) => String((x && x.name) || '').trim())
        .filter((n) => n.length >= 2 && n.length <= 48);
    }
  } catch {}
  waveRelatedCache.set(key, { at: Date.now(), names });
  if (waveRelatedCache.size > 500) waveRelatedCache.clear();
  return names;
}

function shuffleArray(arr) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

async function buildWave(rawQuery, opts = {}) {
  const plus = Boolean(opts && opts.plus);
  const query = String(rawQuery || '').trim();
  const seedArtists = Array.isArray(opts.artists) ? opts.artists.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 5) : [];
  const seedTags = Array.isArray(opts.tags) ? opts.tags.map((s) => String(s || '').trim().toLowerCase()).filter((t) => WAVE_TAG_QUERIES[t]).slice(0, 4) : [];
  const banArtists = Array.isArray(opts.banArtists) ? opts.banArtists.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 8) : [];
  const heard = new Set(Array.isArray(opts.heard) ? opts.heard.map((s) => String(s || '').trim()).filter(Boolean) : []);
  let queries = [];
  let picked = 'auto';
  if (query) {
    queries = [query];
  } else if (seedArtists.length || seedTags.length) {
    picked = 'taste';
  } else {
    const user = getCurrentUser();
    const genres = (user && Array.isArray(user.genres) ? user.genres : []) || [];
    const mapName = {
      'Поп': 'pop', 'Русская': 'pop', 'Рок': 'rock', 'Хип-хоп': 'hiphop',
      'Электроника': 'electronic', 'Джаз': 'jazz', 'Классика': 'classical', 'Спорт': 'workout',
    };
    for (const g of genres) {
      const id = mapName[g] || (WAVE_TAGS[String(g).toLowerCase()] ? String(g).toLowerCase() : null);
      if (id) queries.push(...(WAVE_TAGS[id] || []));
    }
    if (library.liked.length) {
      const rec = library.liked[Math.floor(Math.random() * library.liked.length)];
      if (rec && rec.artist) queries.push(rec.artist);
    }
    if (library.recent.length && Math.random() < 0.5) {
      const rec = library.recent[Math.floor(Math.random() * library.recent.length)];
      if (rec && rec.artist) queries.push(rec.artist);
    }
    if (!queries.length) {
      const key = Object.keys(WAVE_TAGS);
      picked = key[Math.floor(Math.random() * (key.length - 1))];
      queries = WAVE_TAGS[picked].slice();
    } else {
      picked = 'auto';
    }
    queries = shuffleArray([...new Set(queries)]).slice(0, 3);
  }
  if (picked === 'taste') {
    // Personal wave: what the user actually listened to -> similar artists + matching vibe tags.
    const nrm = (s) => String(s || '').replace(/\s+/g, ' ').trim().toLowerCase();
    const seedKeys = [...new Set(seedArtists.map(nrm).filter(Boolean))];
    const seedPairs = seedKeys.map((k) => [k, searchNorm(latinToCyr(k))]);
    const banKeys = [...new Set(banArtists.map(nrm).filter((b) => b.length >= 3))];
    const banPairs = banKeys.map((b) => [b, searchNorm(latinToCyr(b))]);
    const relLists = await Promise.all(seedArtists.slice(0, 2).map((a) => deezerRelatedArtists(a)));
    const relatedPicked = [];
    for (const names of relLists) {
      for (const n of names) {
        const k = nrm(n);
        if (!k) continue;
        if (seedPairs.some(([sk]) => k === sk || k.includes(sk) || sk.includes(k))) continue;
        if (banPairs.some(([b]) => k === b || k.includes(b) || b.includes(k))) continue;
        if (relatedPicked.some((x) => nrm(x) === k)) continue;
        relatedPicked.push(n);
        if (relatedPicked.length >= 4) break;
      }
      if (relatedPicked.length >= 4) break;
    }
    const tagQueries = [];
    seedTags.forEach((tag, ti) => {
      const phrases = WAVE_TAG_QUERIES[tag] || [];
      if (!phrases.length) return;
      tagQueries.push(phrases[0]);
      if (ti === 0 && seedTags.length === 1 && phrases[1]) tagQueries.push(phrases[1]);
    });
    const plan = [
      ...seedArtists.slice(0, 4).map((q) => ({ q, kind: 'artist' })),
      ...relatedPicked.map((q) => ({ q, kind: 'related' })),
      ...tagQueries.slice(0, 4).map((q) => ({ q, kind: 'tag' })),
    ].slice(0, 10);
    const settled = await Promise.allSettled(plan.map((x) => handleSearch(x.q, { plus })));
    const scored = new Map();
    settled.forEach((r, qi) => {
      if (r.status !== 'fulfilled') return;
      const item = plan[qi];
      const list = Array.isArray(r.value && r.value.tracks) ? r.value.tracks : [];
      const qn = searchNorm(item.q);
      const qc = searchNorm(latinToCyr(qn));
      const words = qn.split(' ').filter((w) => w.length >= 3);
      list.slice(0, 24).forEach((tr, i) => {
        if (!tr || !tr.id) return;
        const artistN = searchNorm(tr.artist);
        const artistC = searchNorm(latinToCyr(artistN));
        const hay = searchNorm(String(tr.artist || '') + ' ' + String(tr.title || '') + ' ' + String(tr.album || ''));
        const hayC = searchNorm(latinToCyr(hay));
        if (banPairs.some(([b, bc]) => artistN === b || artistN.includes(b) || hay.includes(b) || artistC === bc || artistC.includes(bc) || hayC.includes(bc))) return;
        const base = Math.max(1, 18 - i);
        let s;
        const hit = (n1, c1, h1, hc1) => (n1 && (artistN === n1 || artistN.includes(n1) || hay.includes(n1) || artistC === c1 || artistC.includes(c1) || hayC.includes(c1)));
        if (item.kind === 'artist') {
          s = hit(qn, qc) ? base * 2 + 8 : base * 0.25;
        } else if (item.kind === 'related') {
          s = hit(qn, qc) ? base * 1.3 + 4 : base * 0.25;
        } else {
          const hits = words.filter((w) => hay.includes(w) || hayC.includes(searchNorm(latinToCyr(w)))).length;
          s = hits ? base * (0.8 + 0.35 * hits) : base * 0.3;
        }
        if (item.kind !== 'artist' && seedPairs.length) {
          let sBoost = 0;
          for (const [sk, sc] of seedPairs) {
            if (artistN === sk || artistN.includes(sk) || hay.includes(sk) || artistC === sc || artistC.includes(sc) || hayC.includes(sc)) { sBoost = 6; break; }
          }
          s += sBoost;
        }
        if (heard.has(tr.id)) s *= 0.4;
        const cur = scored.get(tr.id) || { t: tr, s: 0 };
        cur.s += s;
        scored.set(tr.id, cur);
      });
    });
    const ordered = [...scored.values()].sort((a, b) => b.s - a.s).map((x) => x.t);
    const limit = plus ? 60 : 36;
    const out = [];
    const rest = [];
    const perArtist = new Map();
    for (const t of ordered) {
      const ak = searchNorm(t.artist);
      const n = perArtist.get(ak) || 0;
      if (out.length < limit && n < 3) { out.push(t); perArtist.set(ak, n + 1); } else rest.push(t);
    }
    for (const t of rest) { if (out.length >= limit) break; out.push(t); }
    return {
      query,
      queries: plan.map((x) => x.q),
      mood: 'taste',
      seeds: { artists: seedArtists, tags: seedTags, related: relatedPicked },
      tracks: dedupeTracks(out).slice(0, limit),
    };
  }
  const rawPool = [];
  for (const q of queries) {
    try {
      const res = await handleSearch(q, { plus });
      rawPool.push(...res.tracks);
    } catch {}
  }
  const pool = shuffleArray(dedupeTracks(rawPool));
  return { query, queries, mood: picked, tracks: pool.slice(0, plus ? 60 : 36) };
}

const AUDIO_EXT = new Set(['.mp3', '.m4a', '.aac', '.flac', '.wav', '.ogg', '.opus']);
const folderCoverCache = new Map();


/* ---- import playlist by link (SoundCloud / Deezer / Apple Music / Spotify / Yandex Music / generic JSON-LD) ---- */
const importCache = new Map();

function normalizeImportUrl(input) {
  let s = String(input || '').trim();
  const m = s.match(/https?:\/\/[^\s<>"']+/i);
  if (m) s = m[0];
  s = s.replace(/[),.;]+$/, '');
  if (!/^https?:\/\//i.test(s)) {
    if (/^[\w-]+(\.[\w-]+)+(\/|$)/i.test(s)) s = 'https://' + s;
    else return '';
  }
  try {
    const u = new URL(s);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return '';
    return u.toString();
  } catch {
    return '';
  }
}

async function importFetchText(url, timeoutMs = 15000) {
  const ctrl = new AbortController();
  const tm = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: ctrl.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8',
        'Accept-Language': 'ru-RU,ru;q=0.9,en;q=0.8',
      },
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.text();
  } finally {
    clearTimeout(tm);
  }
}

function importTitleFromHtml(html) {
  const m = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) || html.match(/<title[^>]*>([^<]+)<\/title>/i);
  let s = m ? m[1] : '';
  try { s = s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x27;/g, "'"); } catch {}
  return String(s || '').trim().slice(0, 80);
}

function importLdBlocks(html) {
  const out = [];
  const re = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html))) {
    try { out.push(JSON.parse(m[1].trim())); } catch {}
  }
  return out;
}

function importLdArtist(by) {
  if (!by) return '';
  if (typeof by === 'string') return by;
  if (Array.isArray(by)) return by.map((x) => (x && (x.name || x)) || '').filter(Boolean).join(', ');
  if (typeof by === 'object') return String(by.name || '');
  return '';
}

function importCollectLdTracks(node, out, depth = 0) {
  if (!node || depth > 5 || out.length >= 500) return;
  if (Array.isArray(node)) { for (const x of node) importCollectLdTracks(x, out, depth + 1); return; }
  if (typeof node !== 'object') return;
  const type = String(node['@type'] || '');
  const arr = Array.isArray(node.track) ? node.track : Array.isArray(node.tracks) ? node.tracks : null;
  if (arr) {
    for (const it of arr) {
      if (!it) continue;
      if (typeof it === 'string') { if (it.trim()) out.push({ title: it.trim(), artist: '' }); continue; }
      const title = String(it.name || it.title || '').trim();
      if (!title) continue;
      out.push({ title, artist: importLdArtist(it.byArtist || it.artist || it.author).trim() });
    }
  } else if (/MusicRecording|MusicComposition|MusicTrack|Song|AudioObject/i.test(type) && node.name) {
    out.push({ title: String(node.name).trim(), artist: importLdArtist(node.byArtist || node.artist).trim() });
  } else if (Array.isArray(node.itemListElement)) {
    for (const el of node.itemListElement) {
      const it = el && (el.item || el);
      if (!it) continue;
      if (typeof it === 'string') { if (it.trim()) out.push({ title: it.trim(), artist: '' }); continue; }
      const t = String(it.name || it.title || '').trim();
      if (t) out.push({ title: t, artist: importLdArtist(it.byArtist || it.artist).trim() });
    }
  }
  for (const k of ['@graph', 'mainEntity', 'itemListElement', 'hasPart', 'item', 'track', 'tracks']) {
    if (node[k] && typeof node[k] === 'object') importCollectLdTracks(node[k], out, depth + 1);
  }
}

function importDedupeItems(items) {
  const seen = new Set();
  const out = [];
  for (const it of items || []) {
    const title = String((it && it.title) || '').replace(/\s+/g, ' ').trim().slice(0, 160);
    if (!title) continue;
    const artist = String((it && it.artist) || '').replace(/\s+/g, ' ').trim().slice(0, 120);
    const key = title.toLowerCase() + '|' + artist.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ title, artist });
    if (out.length >= 400) break;
  }
  return out;
}

async function importFromSoundCloud(url) {
  const j = await scApiJson('/resolve?url=' + encodeURIComponent(url));
  if (!j) throw new Error('SoundCloud не отдал данные по ссылке.');
  const kind = String(j.kind || '');
  if (kind === 'playlist') {
    const items = [];
    for (const t of (j.tracks || [])) {
      if (!t) continue;
      const title = String(t.title || '').trim();
      const artist = String((t.user && t.user.username) || '').trim();
      if (title) items.push({ title, artist });
    }
    return { platform: 'soundcloud', title: String(j.title || 'SoundCloud плейлист'), items };
  }
  if (kind === 'track') {
    return { platform: 'soundcloud', title: String(j.title || 'SoundCloud'), items: [{ title: String(j.title || ''), artist: String((j.user && j.user.username) || '') }] };
  }
  if (kind === 'user') throw new Error('Это профиль SoundCloud, а не плейлист. Нужна ссылка на плейлист (soundcloud.com/…/sets/…) или трек.');
  throw new Error('Не удалось разобрать ссылку SoundCloud.');
}

async function importFromDeezer(url) {
  const u = new URL(url);
  const parts = u.pathname.split('/').filter(Boolean);
  let type = '';
  let id = '';
  for (let i = 0; i < parts.length; i++) {
    if ((parts[i] === 'playlist' || parts[i] === 'album' || parts[i] === 'track') && /^\d+$/.test(parts[i + 1] || '')) { type = parts[i]; id = parts[i + 1]; break; }
  }
  if (!type) throw new Error('Не нашёл плейлист, альбом или трек в ссылке Deezer.');
  if (type === 'track') {
    const tr = await fetchJson('https://api.deezer.com/track/' + id);
    return { platform: 'deezer', title: String(tr.title || 'Deezer'), items: [{ title: String(tr.title || ''), artist: String((tr.artist && tr.artist.name) || '') }] };
  }
  if (type === 'album') {
    const al = await fetchJson('https://api.deezer.com/album/' + id);
    const items = ((al.tracks && al.tracks.data) || []).map((t) => ({ title: String(t.title || ''), artist: String((t.artist && t.artist.name) || '') }));
    return { platform: 'deezer', title: String(al.title || 'Deezer альбом'), items };
  }
  const pl = await fetchJson('https://api.deezer.com/playlist/' + id);
  const items = [];
  let next = 'https://api.deezer.com/playlist/' + id + '/tracks?limit=100';
  let guard = 0;
  while (next && guard++ < 8) {
    const page = await fetchJson(next);
    for (const t of (page.data || [])) items.push({ title: String(t.title || ''), artist: String((t.artist && t.artist.name) || '') });
    next = page.next || '';
  }
  return { platform: 'deezer', title: String(pl.title || 'Deezer плейлист'), items };
}

async function importFromApple(url) {
  const u = new URL(url);
  const seg = u.pathname.split('/').filter(Boolean);
  const kind = seg[1] || '';
  if (kind === 'album' || kind === 'song') {
    const m = u.pathname.match(/\/(\d+)(?:\/)?$/);
    if (m) {
      const j = await fetchJson(`https://itunes.apple.com/lookup?id=${m[1]}&entity=song&limit=200&country=ru`);
      const results = j.results || [];
      const songs = results.filter((r) => r.wrapperType === 'track' && r.trackName);
      if (songs.length) {
        const col = results.find((r) => r.wrapperType === 'collection');
        return { platform: 'apple', title: String((col && col.collectionName) || songs[0].collectionName || 'Apple Music'), items: songs.map((s) => ({ title: String(s.trackName || ''), artist: String(s.artistName || '') })) };
      }
    }
  }
  const html = await importFetchText(url, 15000);
  const items = [];
  for (const b of importLdBlocks(html)) importCollectLdTracks(b, items);
  if (!items.length) {
    const ssd = html.match(/<script[^>]*id=["']serialized-server-data["'][^>]*>([\s\S]*?)<\/script>/i);
    if (ssd) {
      try {
        const data = JSON.parse(ssd[1]);
        const walk = (o, d) => {
          if (!o || d > 14) return;
          if (Array.isArray(o)) { o.forEach((x) => walk(x, d + 1)); return; }
          if (typeof o !== 'object') return;
          if (Array.isArray(o.trackList)) {
            for (const t of o.trackList) {
              const nm = String((t && (t.title || t.name)) || '').trim();
              if (!nm) continue;
              const sub = String((t && (t.subtitle || (Array.isArray(t.artists) ? t.artists.map((a) => a && a.name).filter(Boolean).join(', ') : ''))) || '').trim();
              items.push({ title: nm, artist: sub });
            }
          }
          for (const k of Object.keys(o)) walk(o[k], d + 1);
        };
        walk(data, 0);
      } catch {}
    }
  }
  if (!items.length) throw new Error('Не удалось получить треки из ссылки Apple Music.');
  return { platform: 'apple', title: importTitleFromHtml(html) || 'Apple Music', items };
}

async function importFromSpotify(url) {
  const m = String(url).match(/spotify\.com\/(?:intl-[a-z-]+\/)?(playlist|album|track)\/([A-Za-z0-9]+)/i);
  if (!m) throw new Error('Не нашёл плейлист в ссылке Spotify.');
  const kind = m[1];
  const id = m[2];
  const html = await importFetchText('https://open.spotify.com/embed/' + kind + '/' + id, 15000);
  const mm = html.match(/<script[^>]*id=["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i);
  if (mm) {
    try {
      const data = JSON.parse(mm[1]);
      const items = [];
      let title = '';
      const visit = (o, depth) => {
        if (!o || depth > 14) return;
        if (Array.isArray(o)) { o.forEach((x) => visit(x, depth + 1)); return; }
        if (typeof o !== 'object') return;
        if (Array.isArray(o.trackList) && o.trackList.some((t) => t && (t.title || t.name))) {
          if (!title && o.name) title = String(o.name);
          for (const t of o.trackList) {
            const nm = String(t.title || t.name || '').trim();
            if (!nm) continue;
            const sub = String(t.subtitle || (Array.isArray(t.artists) ? t.artists.map((a) => (a && a.name) || '').filter(Boolean).join(', ') : '') || '').trim();
            items.push({ title: nm, artist: sub });
          }
          return;
        }
        for (const k of Object.keys(o)) visit(o[k], depth + 1);
      };
      visit(data, 0);
      if (items.length) return { platform: 'spotify', title: title || 'Spotify плейлист', items };
    } catch {}
  }
  throw new Error('Не удалось получить треки Spotify — возможно, плейлист закрыт или Spotify недоступен.');
}

async function importFromYandex(url) {
  const u = new URL(url);
  const seg = u.pathname.split('/').filter(Boolean);
  let owner = '';
  let kind = '';
  const iu = seg.indexOf('users');
  const ip = seg.indexOf('playlists');
  if (iu >= 0 && ip > iu && seg[iu + 1] && seg[ip + 1]) { owner = seg[iu + 1]; kind = seg[ip + 1]; }
  const tries = [];
  if (owner && kind) tries.push('https://music.yandex.ru/handlers/playlist.jsx?owner=' + encodeURIComponent(owner) + '&kinds=' + encodeURIComponent(kind));
  const htmlToLd = async (pageUrl) => {
    try {
      const html = await importFetchText(pageUrl, 12000);
      const items = [];
      for (const b of importLdBlocks(html)) importCollectLdTracks(b, items);
      if (items.length) return { items, title: importTitleFromHtml(html) || 'Яндекс Музыка' };
    } catch {}
    return null;
  };
  for (const api of tries) {
    try {
      const j = await fetchJson(api, 12000);
      const pl = j && (j.playlist || j);
      const title = String((pl && pl.title) || 'Яндекс Музыка');
      const tracks = (pl && Array.isArray(pl.tracks)) ? pl.tracks : [];
      const items = [];
      for (const t of tracks) {
        const tr = t && t.track ? t.track : t;
        if (!tr || !tr.title) continue;
        const artist = Array.isArray(tr.artists) ? tr.artists.map((a) => a && a.name).filter(Boolean).join(', ') : '';
        items.push({ title: String(tr.title), artist });
      }
      if (items.length) return { platform: 'yandex', title, items };
    } catch {}
  }
  const ld = await htmlToLd(url);
  if (ld) return { platform: 'yandex', title: ld.title, items: ld.items };
  throw new Error('Яндекс Музыка не отдала плейлист по этой ссылке (нужен публичный плейлист или доступ не заблокирован).');
}

async function importFromGeneric(url) {
  const html = await importFetchText(url, 15000);
  const items = [];
  for (const b of importLdBlocks(html)) importCollectLdTracks(b, items);
  if (!items.length) throw new Error('Не удалось найти список треков по ссылке. Поддерживаются SoundCloud, Deezer, Apple Music, Spotify, Яндекс Музыка и страницы с разметкой MusicPlaylist (JSON-LD).');
  return { platform: 'web', title: importTitleFromHtml(html) || 'Импорт по ссылке', items };
}

async function importResolveLink(url) {
  const host = new URL(url).hostname.replace(/^www\./, '').toLowerCase();
  if (/(^|\.)soundcloud\.com$/.test(host)) return importFromSoundCloud(url);
  if (/(^|\.)deezer\.com$/.test(host)) return importFromDeezer(url);
  if (/(^|\.)music\.apple\.com$/.test(host) || /(^|\.)itunes\.apple\.com$/.test(host)) return importFromApple(url);
  if (/(^|\.)spotify\.com$/.test(host)) return importFromSpotify(url);
  if (/(^|\.)music\.yandex\.(ru|com|by|kz|uz)$/.test(host)) return importFromYandex(url);
  return importFromGeneric(url);
}

async function importMatchItems(items) {
  const out = new Array(items.length).fill(null);
  let idx = 0;
  const work = async () => {
    while (idx < items.length) {
      const i = idx++;
      const it = items[i];
      const title = String((it && it.title) || '').trim();
      const artist = String((it && it.artist) || '').trim();
      if (!title) continue;
      const q = (artist ? artist + ' ' : '') + title;
      try {
        const res = await handleSearch(q.slice(0, 120), { plus: false });
        const list = (res && Array.isArray(res.tracks)) ? res.tracks : [];
        let best = null;
        let bestScore = -1;
        for (const tr of list.slice(0, 8)) {
          const s = searchRelevance(title, tr) + (artist ? searchRelevance(artist, tr) * 0.6 : 0);
          if (s > bestScore) { bestScore = s; best = tr; }
        }
        if (best && bestScore >= 4) out[i] = best;
      } catch {}
    }
  };
  await Promise.all(Array.from({ length: 4 }, () => work()));
  const seen = new Set();
  const tracks = [];
  for (const t of out) {
    if (!t || !t.id || seen.has(t.id)) continue;
    seen.add(t.id);
    tracks.push(t);
  }
  return tracks;
}

async function importPlaylistByUrl(rawUrl, offset = 0, limit = 25) {
  const clean = normalizeImportUrl(rawUrl);
  if (!clean) return { ok: false, error: 'Некорректная ссылка. Вставь ссылку на плейлист.' };
  const key = clean.toLowerCase();
  let cached = importCache.get(key);
  if (!cached || Date.now() - cached.at > 10 * 60 * 1000) {
    try {
      const data = await importResolveLink(clean);
      const items = importDedupeItems(data.items || []);
      if (!items.length) return { ok: false, error: 'В плейлисте не нашлось треков.' };
      cached = { at: Date.now(), data: { platform: data.platform || '', title: data.title || 'Импорт', items } };
      importCache.set(key, cached);
      if (importCache.size > 40) importCache.clear();
    } catch (e) {
      const msg = String((e && e.message) || e || 'Не удалось импортировать');
      return { ok: false, error: /HTTP 403/.test(msg) ? 'Сервис закрыл доступ к плейлисту (403). Попробуй публичную ссылку.' : msg };
    }
  }
  const { platform, title, items } = cached.data;
  const off = Math.max(0, Math.min(items.length, Math.floor(Number(offset) || 0)));
  const lim = Math.max(1, Math.min(30, Math.floor(Number(limit) || 25)));
  const batch = items.slice(off, off + lim);
  const tracks = await importMatchItems(batch);
  const next = off + batch.length;
  return { ok: true, platform, title, total: items.length, offset: off, next, matched: tracks.length, tracks };
}

/* -- lyrics -- */
const lyricsCache = new Map();
async function searchLyrics(payload) {
  const rawTitle = String((payload && payload.title) || '').trim();
  let artist = String((payload && payload.artist) || '').trim();
  const duration = Number(payload && payload.duration) || 0;
  if (!rawTitle) return { ok: false, error: 'Нет названия трека' };
  let title = rawTitle;
  let altArtist = '';
  let altTitle = '';
  if (title.includes(' - ')) {
    const parts = title.split(' - ');
    const maybeArtist = parts[0].trim();
    const maybeTitle = parts.slice(1).join(' - ').trim();
    if (maybeTitle && maybeArtist) {
      if (!artist || artist.toLowerCase().includes(maybeArtist.toLowerCase()) || maybeArtist.toLowerCase().includes(artist.toLowerCase())) {
        if (!artist) artist = maybeArtist;
        title = maybeTitle;
      } else {
        altArtist = maybeArtist;
        altTitle = maybeTitle;
      }
    }
  }
  const clean = (str) => String(str || '')
    .replace(/\((?:feat|ft|with|prod|acoustic|live|slowed|speed ?up|nightcore|remix|remaster(?:ed)?|radio edit|version|from )[^)]*\)/gi, ' ')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\b(?:original\s*(?:ver(?:sion)?\.?)?|slowed(?:\s*\+\s*reverb)?|reverb|sped\s*up|speed\s*up|nightcore|remix|remaster(?:ed)?|unreleased(?:\s+version)?|demo(?:\s+version)?|radio\s*edit|lyrics?|audio|official(?:\s+audio)?)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const cleanTitle = clean(title) || title;
  const cleanArtist = clean(artist).split(/,|&|feat\.?|ft\.?/i)[0].trim() || artist;
  const cacheKey = `${title.toLowerCase()}|${artist.toLowerCase()}|${duration}`;
  if (lyricsCache.has(cacheKey)) return lyricsCache.get(cacheKey);
  const fetchJsonWithTimeout = async (url, ms) => {
    const ctrl = new AbortController();
    const tm = setTimeout(() => ctrl.abort(), ms);
    try {
      const r = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'VexBeat/2.2 (desktop music player)', Accept: 'application/json' } });
      if (!r.ok) return null;
      return await r.json();
    } catch {
      return null;
    } finally {
      clearTimeout(tm);
    }
  };
  const pickBest = (list) => {
    if (!Array.isArray(list) || !list.length) return null;
    const score = (x) => {
      let sc = 0;
      if (x.syncedLyrics) sc += 100;
      if (x.plainLyrics) sc += 20;
      if (x.instrumental) sc -= 10;
      if (duration && Number(x.duration)) sc -= Math.min(40, Math.abs(Number(x.duration) - duration) / 3);
      return sc;
    };
    return list.slice().sort((a, b) => score(b) - score(a))[0];
  };
  const queries = [];
  const addQ = (q) => { q = String(q || '').trim(); if (q && !queries.includes(q)) queries.push(q); };
  addQ(`${artist} ${title}`.replace(/\s+/g, ' '));
  addQ(`${cleanArtist} ${cleanTitle}`.replace(/\s+/g, ' '));
  addQ(title);
  addQ(cleanTitle);
  if (altArtist && altTitle) {
    addQ(`${altArtist} ${altTitle}`.replace(/\s+/g, ' '));
    addQ(`${clean(altArtist)} ${clean(altTitle)}`.replace(/\s+/g, ' '));
    addQ(altTitle);
    addQ(clean(altTitle));
  }
  let best = null;
  for (const q of queries) {
    const data = await fetchJsonWithTimeout(`https://lrclib.net/api/search?q=${encodeURIComponent(q)}`, 8000);
    const cand = pickBest(data);
    if (cand && (cand.syncedLyrics || cand.plainLyrics)) {
      if (!best || (cand.syncedLyrics && !best.syncedLyrics)) best = cand;
      if (best.syncedLyrics) break;
    }
  }
  if (!best && cleanArtist && cleanTitle) {
    const data = await fetchJsonWithTimeout(`https://lrclib.net/api/search?track_name=${encodeURIComponent(cleanTitle)}&artist_name=${encodeURIComponent(cleanArtist)}`, 8000);
    const cand = pickBest(data);
    if (cand) best = cand;
  }
  let synced = best && best.syncedLyrics ? best.syncedLyrics : '';
  let plain = best && best.plainLyrics ? best.plainLyrics : '';
  let source = best ? 'lrclib' : '';
  if (!synced && !plain) {
    const ovhTries = [[cleanArtist, cleanTitle], [artist, title]].filter((x) => x[0] && x[1]);
    for (const [a, ti] of ovhTries) {
      const j = await fetchJsonWithTimeout(`https://api.lyrics.ovh/v1/${encodeURIComponent(a)}/${encodeURIComponent(ti)}`, 7000);
      if (j && j.lyrics) { plain = String(j.lyrics).trim(); source = 'lyrics.ovh'; break; }
    }
  }
  const instrumental = Boolean(best && best.instrumental && !synced && !plain);
  const out = { ok: Boolean(synced || plain), synced, plain, instrumental, source, error: synced || plain || instrumental ? '' : 'Текст не найден' };
  if (out.ok || instrumental) lyricsCache.set(cacheKey, out);
  return out;
}


/* ==== end extracted ==== */

const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GOOGLE_ISSUERS = ['https://accounts.google.com', 'accounts.google.com'];
const googleStates = new Map();
let googleCloudConfig = {};
let googleCloudConfigAt = 0;
let googleCloudConfigLoading = null;

function loadGoogleCloudConfig(force) {
  if (!cloud) return Promise.resolve(googleCloudConfig);
  if (!force && googleCloudConfigLoading) return googleCloudConfigLoading;
  if (!force && Date.now() - googleCloudConfigAt < 5 * 60 * 1000) return Promise.resolve(googleCloudConfig);
  googleCloudConfigLoading = (async () => {
    try {
      const v = await cloud.getAppSetting('google_oauth');
      googleCloudConfig = (v && typeof v === 'object') ? v : {};
      googleCloudConfigAt = Date.now();
    } catch {
      googleCloudConfigAt = Date.now() - 4 * 60 * 1000;
    } finally {
      googleCloudConfigLoading = null;
    }
    return googleCloudConfig;
  })();
  return googleCloudConfigLoading;
}

function googleClientConfig() {
  let raw = null;
  try {
    raw = JSON.parse(process.env.VEXBEAT_GOOGLE_OAUTH || '{}');
  } catch {
    raw = {};
  }
  if (!raw || !Object.keys(raw).length) {
    try {
      raw = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'google-oauth.json'), 'utf8')) || {};
    } catch {
      raw = {};
    }
  }
  const cloudCfg = googleCloudConfig || {};
  const clientId = String(process.env.VEXBEAT_GOOGLE_CLIENT_ID || raw.clientId || cloudCfg.clientId || raw.installed?.client_id || raw.web?.client_id || '').trim();
  const clientSecret = String(process.env.VEXBEAT_GOOGLE_CLIENT_SECRET || raw.clientSecret || cloudCfg.clientSecret || raw.installed?.client_secret || raw.web?.client_secret || '').trim();
  const desktop = String(process.env.VEXBEAT_GOOGLE_DESKTOP_REDIRECT || raw.desktop || raw.desktopRedirect || cloudCfg.desktop || cloudCfg.desktopRedirect || '').trim();
  const android = String(process.env.VEXBEAT_GOOGLE_ANDROID_REDIRECT || raw.android || raw.androidRedirect || cloudCfg.android || cloudCfg.androidRedirect || '').trim();
  const mobile = String(process.env.VEXBEAT_GOOGLE_MOBILE_REDIRECT || raw.mobile || raw.mobileRedirect || cloudCfg.mobile || cloudCfg.mobileRedirect || '').trim();
  return { clientId, clientSecret, desktop, android, mobile };
}

function googleEnabled() {
  const c = googleClientConfig();
  return Boolean(c.clientId && (c.desktop || c.android));
}

function googleHasDesktop() {
  const c = googleClientConfig();
  return Boolean(c.clientId && c.desktop);
}

function googleHasAndroid() {
  const c = googleClientConfig();
  return Boolean(c.clientId && c.android);
}

function parseGoogleCallbackUrl(raw) {
  try {
    const u = new URL(String(raw || ''));
    const proto = String(u.searchParams.get('vexproto') || '').toLowerCase();
    const scheme = String(u.searchParams.get('vexscheme') || '').toLowerCase();
    const state = u.searchParams.get('state') || '';
    const code = u.searchParams.get('code') || '';
    const error = u.searchParams.get('error') || '';
    if (proto === 'vexbeat' && scheme) return { kind: 'native', state, scheme, code, error };
    if (proto === 'cap') return { kind: 'cap', state, code, error };
    return { kind: 'desktop', state, code, error };
  } catch {
    return null;
  }
}


async function mobileGoogleToken(body) {
  const cb = parseGoogleCallbackUrl(body && body.callback);
  if (!cb || !cb.state) return { ok: false, error: 'Некорректный redirect.' };
  const pending = googleStates.get(cb.state);
  if (!pending || pending.used) return { ok: false, error: 'Ссылка устарела — начни вход заново.' };
  if (cb.kind === 'native') {
    if (pending.kind !== 'native' || String(body.scheme || '').toLowerCase() !== cb.scheme) return { ok: false, error: 'Не совпадает схема приложения.' };
  } else if (cb.kind === 'cap') {
    if (pending.kind !== 'cap') return { ok: false, error: 'Не совпадает приложение.' };
  } else {
    return { ok: false, error: 'Некорректный redirect.' };
  }
  pending.used = true;
  googleStates.delete(cb.state);
  if (cb.error) return { ok: false, error: 'Вход через Google отменён.' };
  if (!cb.code) return { ok: false, error: 'Google не передал код.' };
  const res = await completeGoogleLogin({ code: cb.code, redirectUri: pending.redirectUri, codeVerifier: pending.verifier });
  if (!res.ok) return res;
  const user = upsertLocalCloudUser(res.user);
  saveUsers();
  await ensureAdminFlag(user);
  await ensureMobileUserCloud(user);
  return { ok: true, user: cloud.adminPublicUser(res.user), token: newMobileToken(user.id) };
}

async function completeGoogleLogin({ idToken, code, redirectUri, codeVerifier }) {
  if (!cloud) return { ok: false, error: 'Облачные аккаунты сейчас недоступны.' };
  const cfg = googleClientConfig();
  let idTokenV = String(idToken || '');
  if (!idTokenV) {
    if (!cfg.clientId || !code || !redirectUri || !codeVerifier) return { ok: false, error: 'Некорректный ответ Google.' };
    try {
      const r = await fetch(GOOGLE_TOKEN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ code, client_id: cfg.clientId, ...(cfg.clientSecret ? { client_secret: cfg.clientSecret } : {}), redirect_uri: redirectUri, grant_type: 'authorization_code', code_verifier: codeVerifier }).toString(),
      });
      const j = await r.json();
      if (!r.ok || !j || !j.id_token) return { ok: false, error: (j && (j.error_description || j.error)) || 'Google не выдал токен.' };
      idTokenV = String(j.id_token);
    } catch (e) {
      return { ok: false, error: 'Не удалось связаться с Google: ' + String((e && e.message) || e) };
    }
  }
  try {
    const vr = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idTokenV), { headers: { Accept: 'application/json' } });
    const info = await vr.json();
    if (!vr.ok || !info || !info.sub) return { ok: false, error: 'Google токен не принят.' };
    if (!GOOGLE_ISSUERS.includes(String(info.iss || ''))) return { ok: false, error: 'Неверный издатель токена.' };
    if (String(info.aud || '') !== cfg.clientId) return { ok: false, error: 'Токен выдан для другого приложения.' };
    if (!(info.email_verified === true || info.email_verified === 'true')) return { ok: false, error: 'Email Google не подтверждён.' };
    const res = await cloud.loginWithGoogle({ sub: info.sub, email: info.email, name: info.name || info.given_name || '', picture: info.picture || '' });
    if (!res || !res.ok || !res.user) return { ok: false, error: (res && res.error) || 'Не удалось войти через Google.' };
    if (res.user.banned) {
      return { ok: false, error: `Аккаунт заблокирован администратором.${res.user.banReason ? ' Причина: ' + res.user.banReason : ''}` };
    }
    return { ok: true, user: res.user };
  } catch (e) {
    return { ok: false, error: 'Проверка Google не удалась: ' + String((e && e.message) || e) };
  }
}



/* ---- http server ---- */
// Signed stateless mobile tokens (survive server restarts/redeploys).
// Secret is stable: env VEXBEAT_TOKEN_SECRET -> cloud DB URL -> local fallback.
const MOBILE_TOKEN_SECRET = (() => {
  if (process.env.VEXBEAT_TOKEN_SECRET) return process.env.VEXBEAT_TOKEN_SECRET;
  if (process.env.VEXBEAT_CLOUD_DB_URL) return process.env.VEXBEAT_CLOUD_DB_URL;
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  try { const c = require('./cloud'); if (c && c.dbUrl) return c.dbUrl; } catch {}
  return 'vexbeat-mobile-token-secret-v1';
})();
const MOBILE_TOKEN_TTL_MS = 365 * 24 * 60 * 60 * 1000;
function readSessionFile() { try { return JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'mobile-sessions.json'), 'utf8')) || {}; } catch { return {}; } }
function saveMobileSessionsFile() { try { const o = {}; for (const [t, r] of mobileSessions) o[t] = typeof r === 'string' ? r : r.uid; fs.writeFileSync(path.join(DATA_DIR, 'mobile-sessions.json'), JSON.stringify(o), 'utf8'); } catch {} }
function loadLegacySessions() {
  try {
    const o = readSessionFile();
    for (const [tok, uid] of Object.entries(o)) if (tok && uid) mobileSessions.set(tok, { uid: String(uid), at: 0 });
  } catch {}
}
loadLegacySessions();
function mobileB64(buf) { return Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function mobileTokenSig(payload) { return mobileB64(crypto.createHmac('sha256', MOBILE_TOKEN_SECRET).update(payload).digest()); }
function newMobileToken(userId) {
  const payload = mobileB64(JSON.stringify({ u: String(userId), t: Date.now() }));
  return 'm2.' + payload + '.' + mobileTokenSig(payload);
}
function verifyMobileToken(token) {
  const s = String(token || '');
  if (!s.startsWith('m2.')) return null;
  const parts = s.split('.');
  if (parts.length !== 3) return null;
  const expect = mobileTokenSig(parts[1]);
  const got = parts[2];
  if (got.length !== expect.length) return null;
  let sigOk = false;
  try { sigOk = crypto.timingSafeEqual(Buffer.from(got), Buffer.from(expect)); } catch { sigOk = false; }
  if (!sigOk) return null;
  try {
    const data = JSON.parse(Buffer.from(parts[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
    if (!data || !data.u) return null;
    if (data.t && Date.now() - Number(data.t) > MOBILE_TOKEN_TTL_MS) return null;
    return String(data.u);
  } catch { return null; }
}
function mobileSessionUser(token) {
  const s = String(token || '');
  if (!s) return null;
  const v = verifyMobileToken(s);
  if (v) return v;
  const r = mobileSessions.get(s);
  return r ? (typeof r === 'string' ? r : r.uid) : null;
}
function lanAddress() { return ''; }
function mobileUrl() { return ''; }

function googleEnabled() {
  const c = googleClientConfig();
  return Boolean(c.clientId && (c.desktop || c.android));
}

function googleHasAndroid() {
  const c = googleClientConfig();
  return Boolean(c.clientId && c.android);
}



async function mobileTokenPlus(token) {
  if (!token) return false;
  const uid = mobileSessionUser(token);
  if (!uid || !cloud) return false;
  try { const u = await cloud.getUser(uid); return isPlusUser(u); } catch { return false; }
}

const MOBILE_MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 5197;

function serveStatic(res, filePath) {
  try {
    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Not found'); return; }
    const type = MOBILE_MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
    const headers = { 'Content-Type': type, 'Cache-Control': 'no-cache', 'Cross-Origin-Resource-Policy': 'same-origin' };
    if (type.startsWith('text/html')) {
      headers['Content-Security-Policy'] = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; media-src 'self' blob: https:; connect-src 'self' https:; font-src 'self' data:; worker-src 'self' blob:; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
    }
    res.writeHead(200, headers);
    fs.createReadStream(filePath).pipe(res);
  } catch { try { res.writeHead(500); res.end('error'); } catch {} }
}


const RATE_WINDOW_MS = 60000;
const rateBuckets = new Map();
function rateLimitHit(key, limit) {
  const now = Date.now();
  let b = rateBuckets.get(key);
  if (!b || now - b.start >= RATE_WINDOW_MS) { b = { start: now, count: 0 }; rateBuckets.set(key, b); }
  b.count++;
  if (rateBuckets.size > 5000) { for (const [k, v] of rateBuckets) if (now - v.start >= RATE_WINDOW_MS) rateBuckets.delete(k); }
  return b.count > limit;
}
function clientIpOf(req) {
  const xff = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return xff || (req.socket && req.socket.remoteAddress) || 'unknown';
}

// ---------- онлайн-чат (общий чат VexBeat) ----------
const chatPresence = new Map();
const chatLastSend = new Map();
function chatOnlineCount(clientId) {
  const now = Date.now();
  if (clientId) chatPresence.set(String(clientId).slice(0, 80), now);
  for (const [k, t] of chatPresence) if (now - t > 25000) chatPresence.delete(k);
  return chatPresence.size;
}
function chatCleanText(raw) {
  return String(raw || '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/\r/g, '').trim().slice(0, 500);
}

async function handleMobileApi(req, res, u) {
  const json = (code, obj) => {
    res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(obj));
  };
  const p = u.pathname;
  try {
    if ((p === '/m/api/info' || p.startsWith('/m/api/google/')) && Date.now() - googleCloudConfigAt > 60 * 1000) {
      try { await loadGoogleCloudConfig(false); } catch {}
    }
    if (req.method === 'GET' && p === '/m/api/info') {
      return json(200, {
        ok: true,
        app: APP_NAME,
        version: APP_VERSION,
        hasCloud: Boolean(cloud),
        google: googleEnabled(),
        googleAndroid: googleHasAndroid(),
        chat: true,
      });
    }
    if (req.method === 'GET' && p === '/m/api/home') {
      return json(200, await handleHome());
    }
    if (req.method === 'GET' && p === '/m/api/search') {
      const plus = await mobileTokenPlus(u.searchParams.get('token') || '');
      return json(200, await handleSearch(u.searchParams.get('q') || '', { plus }));
    }
    if (req.method === 'POST' && p === '/m/api/resolve') {
      const body = await readJsonBody(req);
      const track = await resolveTrack(body && body.track);
      return json(200, { ok: Boolean(track), track });
    }
    if (req.method === 'GET' && p === '/m/api/wave') {
      const plus = await mobileTokenPlus(u.searchParams.get('token') || '');
      const splitList = (name, len) => String(u.searchParams.get(name) || '').split('|').map((s) => s.trim()).filter(Boolean).slice(0, len);
      const artists = splitList('artists', 5);
      const tags = splitList('tags', 4).map((s) => s.toLowerCase());
      const banArtists = splitList('ban', 8);
      const heard = splitList('heard', 60);
      return json(200, await buildWave(u.searchParams.get('query') || '', { plus, artists, tags, banArtists, heard }));
    }
    if ((req.method === 'POST' || req.method === 'GET') && p === '/m/api/import/playlist') {
      let body = {};
      if (req.method === 'POST') { try { body = await readJsonBody(req); } catch { body = {}; } }
      const urlIn = String((body && body.url) || u.searchParams.get('url') || '');
      const off = Number((body && body.offset != null) ? body.offset : (u.searchParams.get('offset') || 0)) || 0;
      const lim = Number((body && body.limit != null) ? body.limit : (u.searchParams.get('limit') || 25)) || 25;
      return json(200, await importPlaylistByUrl(urlIn, off, lim));
    }
    if (req.method === 'GET' && p === '/m/api/lyrics') {
      return json(
        200,
        await searchLyrics({
          title: u.searchParams.get('title') || '',
          artist: u.searchParams.get('artist') || '',
          duration: Number(u.searchParams.get('duration')) || 0,
        })
      );
    }
    if (req.method === 'GET' && p === '/m/api/chat/messages') {
      if (!cloud) return json(200, { ok: false, error: 'Облачный чат сейчас недоступен.' });
      const after = Number(u.searchParams.get('after') || 0) || 0;
      const limit = Number(u.searchParams.get('limit') || 80) || 80;
      const messages = await cloud.chatListMessages({ afterId: after, limit });
      return json(200, { ok: true, messages, online: chatOnlineCount(u.searchParams.get('clientId') || ''), serverTime: Date.now() });
    }
    if (req.method === 'POST' && p === '/m/api/chat/send') {
      if (!cloud) return json(200, { ok: false, error: 'Облачный чат сейчас недоступен.' });
      let body = {};
      try { body = await readJsonBody(req); } catch { body = {}; }
      const text = chatCleanText(body && body.text);
      if (!text) return json(200, { ok: false, error: 'Пустое сообщение.' });
      const clientId = String((body && body.clientId) || '').slice(0, 80);
      const throttleKey = clientId || clientIpOf(req);
      const now = Date.now();
      const lastAt = chatLastSend.get(throttleKey) || 0;
      if (now - lastAt < 700) return json(200, { ok: false, error: 'Слишком часто — подожди секунду.' });
      let userId = String((body && body.userId) || '').slice(0, 80);
      let name = String((body && body.name) || '').trim().slice(0, 40) || 'Гость';
      let avatar = String((body && body.avatar) || '').trim().slice(0, 500);
      if (userId) {
        try {
          const cu = await cloud.getUser(userId);
          if (cu) {
            if (cu.banned) return json(200, { ok: false, error: 'Аккаунт заблокирован администратором.' });
            userId = cu.id;
            name = cu.name || name;
            if (cu.avatar) avatar = cu.avatar;
          }
        } catch {}
      }
      const message = await cloud.chatAddMessage({ userId, name, avatar, text });
      if (!message) return json(200, { ok: false, error: 'Не удалось отправить сообщение.' });
      chatLastSend.set(throttleKey, now);
      for (const [k, t] of chatLastSend) if (now - t > 10 * 60 * 1000) chatLastSend.delete(k);
      return json(200, { ok: true, message, online: chatOnlineCount(clientId) });
    }
    if (req.method === 'POST' && p === '/m/api/auth/register') {
      if (!cloud) return json(200, { ok: false, error: 'Облачные аккаунты сейчас недоступны.' });
      const body = await readJsonBody(req);
      const r = await cloud.register({ name: body && body.name, email: body && body.email, password: body && body.password });
      if (r && r.ok && r.user) return json(200, { ok: true, user: cloud.adminPublicUser(r.user), token: newMobileToken(r.user.id) });
      return json(200, { ok: false, error: (r && r.error) || 'Не удалось зарегистрироваться.' });
    }
    if (req.method === 'POST' && p === '/m/api/auth/login') {
      if (!cloud) return json(200, { ok: false, error: 'Облачные аккаунты сейчас недоступны.' });
      const body = await readJsonBody(req);
      const r = await cloud.login({ email: body && body.email, password: body && body.password });
      if (r && r.ok && r.user) {
        if (r.user.banned) {
          return json(200, { ok: false, error: `Аккаунт заблокирован администратором.${r.user.banReason ? ' Причина: ' + r.user.banReason : ''}` });
        }
        return json(200, { ok: true, user: cloud.adminPublicUser(r.user), token: newMobileToken(r.user.id) });
      }
      return json(200, { ok: false, error: (r && r.error) || 'Не удалось войти.' });
    }
    if (req.method === 'POST' && p === '/m/api/google/start') {
      if (!cloud) return json(200, { ok: false, error: 'Облачные аккаунты сейчас недоступны.' });
      const cfg = googleClientConfig();
      if (!cfg.clientId || !cfg.android) return json(200, { ok: false, error: 'Вход через Google не настроен.' });
      const body = await readJsonBody(req);
      const native = Boolean(body && body.native);
      const scheme = native ? String(body.scheme || '').toLowerCase().replace(/[^a-z0-9+.-]/g, '') : '';
      const cap = String((body && body.cap) || '');
      const schemeFor = native ? scheme : cap;
      if (!schemeFor) return json(200, { ok: false, error: 'Не указано приложение.' });
      const redirectUri = cfg.android;
      for (const [k, v] of googleStates) if (v && v.at && Date.now() - v.at > 20 * 60 * 1000) googleStates.delete(k);
      const state = crypto.randomBytes(18).toString('hex');
      const verifier = crypto.randomBytes(32).toString('base64url');
      const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
      googleStates.set(state, {
        kind: native ? 'native' : 'cap',
        scheme: schemeFor,
        verifier,
        redirectUri,
        used: false,
        at: Date.now(),
      });
      const authUrl = new URL(GOOGLE_AUTH_URL);
      authUrl.searchParams.set('client_id', cfg.clientId);
      authUrl.searchParams.set('redirect_uri', redirectUri);
      authUrl.searchParams.set('response_type', 'code');
      authUrl.searchParams.set('scope', 'openid email profile');
      authUrl.searchParams.set('state', state);
      authUrl.searchParams.set('code_challenge', challenge);
      authUrl.searchParams.set('code_challenge_method', 'S256');
      authUrl.searchParams.set('prompt', 'select_account');
      return json(200, { ok: true, url: authUrl.toString(), state });
    }
    if (req.method === 'GET' && p === '/m/api/google/redirect') {
      const q = u.searchParams;
      const state = q.get('state') || '';
      const code = q.get('code') || '';
      const err = q.get('error') || '';
      const pending = state ? googleStates.get(state) : null;
      const showPage = (title, text) => {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(`<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>VexBeat</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#000;color:#f2f2f2;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;text-align:center;padding:24px}div{max-width:360px}h1{font-size:22px;margin:0 0 10px}p{color:#8e8e93;line-height:1.5;margin:0}</style></head><body><div><h1>${title}</h1><p>${text}</p></div></body></html>`);
      };
      if (!pending || pending.used) return showPage('Ссылка устарела', 'Запусти вход через Google ещё раз в приложении VexBeat.');
      const tail = err ? `&error=${encodeURIComponent(err)}` : `&code=${encodeURIComponent(code)}`;
      if (pending.kind === 'native') {
        const scheme = String(pending.scheme || 'vexbeat').toLowerCase();
        const target = `${scheme}://oauth2redirect?vexproto=vexbeat&vexscheme=${encodeURIComponent(scheme)}&state=${encodeURIComponent(state)}${tail}`;
        res.writeHead(302, { Location: target, 'Cache-Control': 'no-store' });
        res.end();
        return;
      }
      if (pending.kind === 'cap') {
        res.writeHead(302, { Location: `https://localhost/oauth2redirect?vexproto=cap&state=${encodeURIComponent(state)}${tail}`, 'Cache-Control': 'no-store' });
        res.end();
        return;
      }
      return showPage('Вход через Google', 'Вернись в приложение VexBeat.');
    }
    if (req.method === 'POST' && p === '/m/api/google/pc') {
      return json(200, { ok: false, error: 'Вход с подтверждением на ПК недоступен на сервере — используй вход через Google в приложении.' });
    }
    if (req.method === 'GET' && p === '/m/api/google/pc/status') {
      return json(200, { ok: false, error: 'Запрос не найден — начни вход заново.' });
    }
    if (req.method === 'POST' && p === '/m/api/google/callback') {
      if (!cloud) return json(200, { ok: false, error: 'Облачные аккаунты сейчас недоступны.' });
      const body = await readJsonBody(req);
      const r = await mobileGoogleToken(body);
      if (r && r.ok) return json(200, { ok: true, user: r.user, token: r.token });
      return json(200, { ok: false, error: (r && r.error) || 'Вход через Google не удался.' });
    }
    if (req.method === 'POST' && p === '/m/api/auth/google') {
      if (!cloud) return json(200, { ok: false, error: 'Облачные аккаунты сейчас недоступны.' });
      const body = await readJsonBody(req);
      const res = await completeGoogleLogin({ idToken: body && body.idToken });
      if (!res || !res.ok || !res.user) return json(200, { ok: false, error: (res && res.error) || 'Вход через Google не удался.' });
      const user = upsertLocalCloudUser(res.user);
      saveUsers();
      await ensureAdminFlag(user);
      return json(200, { ok: true, user: cloud.adminPublicUser(res.user), token: newMobileToken(user.id) });
    }
    if (req.method === 'GET' && p === '/m/api/me') {
      const uid = mobileSessionUser(u.searchParams.get('token'));
      if (!uid) return json(200, { ok: false, error: 'Сессия не найдена.' });
      if (!cloud) return json(200, { ok: false, error: 'Облако недоступно.' });
      const user = await cloud.getUser(uid);
      if (!user) return json(200, { ok: false, error: 'Аккаунт не найден.' });
      if (user.banned) return json(200, { ok: false, error: 'Аккаунт заблокирован администратором.' });
      return json(200, { ok: true, user: cloud.adminPublicUser(user), token: newMobileToken(user.id) });
    }
    if (p === '/m/api/sync') {
      const uid = mobileSessionUser(u.searchParams.get('token'));
      if (!uid) return json(200, { ok: false, error: 'Сессия не найдена.' });
      if (!cloud) return json(200, { ok: false, error: 'Облако недоступно.' });
      if (req.method === 'GET') {
        const data = await cloud.loadUserData(uid);
        return json(200, { ok: true, library: (data && data.library) || {}, prefs: (data && data.prefs) || {} });
      }
      if (req.method === 'POST') {
        const body = await readJsonBody(req);
        const lib = (body && body.library) || {};
        const cleanLib = {
          liked: Array.isArray(lib.liked) ? lib.liked.slice(0, 3000) : [],
          playlists: Array.isArray(lib.playlists) ? lib.playlists.slice(0, 300) : [],
          recent: Array.isArray(lib.recent) ? lib.recent.slice(0, 60) : [],
          searchHistory: Array.isArray(lib.searchHistory) ? lib.searchHistory.filter((x) => typeof x === 'string').slice(0, 12) : [],
        };
        const existing = await cloud.loadUserData(uid);
        await cloud.saveUserData(uid, cleanLib, (existing && existing.prefs) || {});
        return json(200, { ok: true });
      }
    }
    return json(404, { ok: false, error: 'not found' });
  } catch (e) {
    try { console.error('[VexBeat] api error:', (e && (e.stack || e.message)) || e); } catch {}
    return json(500, { ok: false, error: 'Ошибка сервера.' });
  }
}



const server = http.createServer(async (req, res) => {
  try {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    const u = new URL(req.url, 'http://mobile.local');
    const origin = String(req.headers.origin || '');
    const selfHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').toLowerCase();
    let originHost = '';
    try { originHost = origin ? new URL(origin).host.toLowerCase() : ''; } catch {}
    const originAllowed = Boolean(origin) && (
      /^(capacitor|ionic):\/\/localhost$/i.test(origin) ||
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin) ||
      (Boolean(originHost) && Boolean(selfHost) && originHost === selfHost)
    );
    if (originAllowed) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Max-Age', '600');
    }
    if (req.method === 'OPTIONS') { res.writeHead(originAllowed ? 204 : 403); res.end(); return; }
    const p = u.pathname;
    if (p.startsWith('/m/api/')) {
      const ip = clientIpOf(req);
      const isAuth = p.startsWith('/m/api/auth/') || p.startsWith('/m/api/google/');
      if (rateLimitHit((isAuth ? 'auth:' : 'api:') + ip, isAuth ? 30 : 300)) {
        res.writeHead(429, { 'Content-Type': 'application/json; charset=utf-8', 'Retry-After': '60', 'Cache-Control': 'no-store' });
        res.end(JSON.stringify({ ok: false, error: 'Слишком много запросов. Попробуй чуть позже.' }));
        return;
      }
      await handleMobileApi(req, res, u); return;
    }
    if (p === '/' || p === '/index.html') { serveStatic(res, path.join(ROOT, 'mobile', 'index.html')); return; }
    if (p === '/mobile.css' || p === '/mobile.js' || p === '/manifest.webmanifest') { serveStatic(res, path.join(ROOT, 'mobile', p.slice(1))); return; }
    const m = /^\/(fonts|vendor|assets)\/([A-Za-z0-9._-]+)$/.exec(p);
    if (m) {
      const dir = m[1] === 'fonts' ? path.join(ROOT, 'src', 'fonts') : m[1] === 'vendor' ? path.join(ROOT, 'src', 'vendor') : path.join(ROOT, 'assets');
      serveStatic(res, path.join(dir, m[2])); return;
    }
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Not found');
  } catch (e) { try { res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Server error'); } catch {} }
});
(async () => {
  try { await loadGoogleCloudConfig(true); } catch {}
  try {
    const t = setInterval(() => { loadGoogleCloudConfig(true).catch(() => {}); }, 5 * 60 * 1000);
    if (t && typeof t.unref === 'function') t.unref();
  } catch {}
  server.listen(PORT, '0.0.0.0', () => console.log('[VexBeat server] http://0.0.0.0:' + PORT + ' cloud=' + Boolean(cloud) + ' google=' + googleEnabled()));
})();
