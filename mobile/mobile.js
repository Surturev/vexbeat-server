(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) =>
    String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const ICON = {
    home: '<svg viewBox="0 0 24 24"><path d="M3.7 10.7 12 3.8l8.3 6.9v8.4a1.1 1.1 0 0 1-1.1 1.1h-4.5v-6.4H9.3v6.4H4.8a1.1 1.1 0 0 1-1.1-1.1z"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="10.7" cy="10.7" r="6.6"/><path d="m15.8 15.8 4.7 4.7"/></svg>',
    wave: '<svg viewBox="0 0 24 24"><path d="M3 12h2.4l1.8-6 2.6 13 2.6-17 2.6 14 1.8-4H21"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20.4S4.3 15.7 4.3 9.7a4.5 4.5 0 0 1 7.7-2.9 4.5 4.5 0 0 1 7.7 2.9c0 6-7.7 10.7-7.7 10.7z"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.2" r="3.8"/><path d="M4.8 20c.6-3.7 3.3-5.9 7.2-5.9s6.6 2.2 7.2 5.9"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M8 5.2v13.6L19 12z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M7 5h3.4v14H7zM13.6 5H17v14h-3.4z"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M6 5.4v13.2L16 12zM16.6 5h1.8v14h-1.8z"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><path d="M18 5.4v13.2L8 12zM5.6 5h1.8v14H5.6z"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    down: '<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M14.5 6 8.5 12l6 6"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    tg: '<svg viewBox="0 0 24 24"><path d="M21.3 3.9 2.9 11c-.9.4-.9 1.6 0 2l4.4 1.4 1.7 5.3c.2.7 1.1.9 1.6.3l2.4-2.6 4.6 3.4c.6.4 1.4.1 1.6-.6l3-15.1c.2-.9-.4-1.5-1.3-1.2z"/><path d="m8.3 14.1 10.6-8.3-8.3 9.3"/></svg>',
    gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 8.9 19.3a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.7 8.9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9.1a1.7 1.7 0 0 0 1.03-1.56V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87v.02a1.7 1.7 0 0 0 1.56 1.03H21a2 2 0 1 1 0 4h-.09A1.7 1.7 0 0 0 19.4 15Z"/></svg>',
    crown: '<svg viewBox="0 0 24 24"><path d="m3.5 8 4.6 4.5L12 4.6l3.9 7.9L20.5 8l-1.7 10.4H5.2z"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="m12 3.4 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.8l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="m5 12.4 4.2 4.1L19 6.5"/></svg>',
    google: '<svg viewBox="0 0 24 24"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.3-.2-1.9H12v3.7h5.4a4.6 4.6 0 0 1-2 3v2.5h3.3c1.9-1.8 2.9-4.4 2.9-7.3z"/><path fill="#34A853" d="M12 21.6c2.7 0 5-.9 6.7-2.4l-3.3-2.5c-.9.6-2.1 1-3.4 1-2.6 0-4.8-1.8-5.6-4.2H3v2.6a10 10 0 0 0 9 5.5z"/><path fill="#FBBC05" d="M6.4 13.5a6 6 0 0 1 0-3.8V7.1H3a10 10 0 0 0 0 8.9z"/><path fill="#EA4335" d="M12 6.1c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3 7.1l3.4 2.6C7.2 7.9 9.4 6.1 12 6.1z"/></svg>',
  };
  const APP_SCHEME = 'vexbeat';
  const IS_NATIVE = (location.protocol === 'https:' || /^https?:\/\/(localhost|127\.0\.0\.1)$/.test(location.origin)) && Boolean(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const SERVER_KEY = 'vb_m_server';
  // Compile-time hosted backend (set by scripts/build-android.ps1 when deploying VexBeat server).
  // When empty, the Android app asks for a server address on first launch.
  const DEFAULT_SERVER = 'https://vexbeat-server.onrender.com';
  let googleBusy = false;
  function serverBase() {
    if (!IS_NATIVE) return '';
    const saved = String(LS.get(SERVER_KEY, '') || '').trim().replace(/\/+$/, '');
    return saved || DEFAULT_SERVER;
  }
  function normalizeServer(input) {
    let s = String(input || '').trim();
    if (!s) return '';
    if (!/^https?:\/\//i.test(s)) s = 'http://' + s;
    try {
      const u = new URL(s);
      if (!u.port && u.protocol === 'http:') u.port = '5197';
      return (u.origin + u.pathname).replace(/\/+$/, '');
    } catch {
      return '';
    }
  }
  function apiUrl(path) {
    const base = serverBase();
    if (!base) return path;
    if (/^https?:\/\//i.test(path)) return path;
    return base + (path.startsWith('/') ? path : '/' + path);
  }

  const TG_SELLER = 'Faramedov';
  const TG_STARS_RUB = 1.64;

  const LS = {
    get(k, d) {
      try {
        const v = localStorage.getItem(k);
        return v ? JSON.parse(v) : d;
      } catch {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, JSON.stringify(v));
      } catch {}
    },
    del(k) {
      try {
        localStorage.removeItem(k);
      } catch {}
    },
  };

  function normalizeLib(l) {
    l = l && typeof l === 'object' ? l : {};
    return {
      liked: Array.isArray(l.liked) ? l.liked.filter((t) => t && t.id) : [],
      playlists: Array.isArray(l.playlists)
        ? l.playlists
            .filter((p) => p && p.id)
            .map((p) => ({
              id: String(p.id),
              name: String(p.name || 'Плейлист'),
              tracks: Array.isArray(p.tracks) ? p.tracks.filter((t) => t && t.id) : [],
              createdAt: Number(p.createdAt) || Date.now(),
            }))
        : [],
      recent: Array.isArray(l.recent) ? l.recent.filter((t) => t && t.id) : [],
      searchHistory: Array.isArray(l.searchHistory) ? l.searchHistory.filter((x) => typeof x === 'string') : [],
    };
  }

  const WAVE_TAGS = {
    electronic: ['electronic', 'synthwave', 'dance'],
    pop: ['популярная музыка', 'pop hits'],
    rock: ['rock hits', 'classic rock'],
    hiphop: ['hip hop', 'trap'],
    jazz: ['jazz classics', 'smooth jazz'],
    classical: ['classical music', 'classical piano'],
    chill: ['chill music', 'lofi'],
    workout: ['workout music', 'running music'],
    night: ['night music', 'synthwave night drive', 'deep house night'],
    happy: ['happy music', 'feel good songs', 'dance party'],
    focus: ['focus music', 'lofi beats', 'ambient study'],
    drive: ['night drive', 'road trip music', 'synthwave drive'],
    hype: ['hype music', 'pump up songs', 'trap'],
    sleep: ['sleep music', 'ambient sleep', 'calm piano'],
    calm: ['calm music', 'relaxing music', 'acoustic chill'],
    nostalgia: ['nostalgia hits', '2000s hits', 'throwback'],
    sad: ['sad songs', 'melancholic music', 'sad piano'],
    auto: ['популярная музыка', 'hits', 'pop', 'electronic dance'],
  };
  function wavePeriodLabel() {
    const h = new Date().getHours();
    if (h >= 5 && h < 11) return 'Утренний mmix';
    if (h >= 11 && h < 17) return 'Дневной mmix';
    if (h >= 17 && h < 22) return 'Вечерний mmix';
    return 'Ночной mmix';
  }
  const MOODS = [
    ['auto', 'Авто'],
    ['night', 'Ночное'],
    ['happy', 'Радостное'],
    ['focus', 'Фокус'],
    ['drive', 'Драйв'],
    ['hype', 'Хайп'],
    ['sleep', 'Сон'],
    ['calm', 'Спокойное'],
    ['nostalgia', 'Ностальгия'],
    ['sad', 'Грустное'],
    ['workout', 'Спорт'],
    ['electronic', 'Электроника'],
    ['pop', 'Поп'],
    ['rock', 'Рок'],
    ['hiphop', 'Хип-хоп'],
    ['jazz', 'Джаз'],
    ['classical', 'Классика'],
    ['chill', 'Чилл'],
  ];

  const state = {
    tab: 'library',
    home: null,
    homeLoading: true,
    homeError: '',
    q: '',
    search: null,
    searchLoading: false,
    searchError: '',
    wave: null,
    waveLoading: false,
    waveMood: 'auto',
    waveEnergy: 55,
    waveNovelty: 40,
    waveLang: 'any',
    waveGenres: [],
    library: normalizeLib(LS.get('vb_m_library', null)),
    libraryTab: 'liked',
    playlistId: null,
    user: LS.get('vb_m_user', null),
    token: LS.get('vb_m_token', ''),
    profileMode: 'login',
    profileError: '',
    profileBusy: false,
    info: { hasCloud: false },
    current: null,
    queue: [],
    idx: -1,
    playing: false,
    loadingTrack: false,
    sheet: false,
    lyrics: { open: false, key: '', loading: false, data: null, error: '', lines: null, active: -1 },
    pendingTrack: null,
    mediaFilter: 'all',
    filterOpen: false,
    mediaView: 'grid',
    mediaSub: '',
    sortAlpha: false,
    repeat: 'off',
    shuffle: false,
    islandOpen: false,
    sleepAt: 0,
    banned: {},
    disliked: (function () {
      const d = LS.get('vb_m_wave_dislike', null) || {};
      return { ids: d.ids && typeof d.ids === 'object' ? d.ids : {}, artists: d.artists && typeof d.artists === 'object' ? d.artists : {} };
    })(),
    shelfCovers: LS.get('vb_m_shelves', {}),
    shelfBusy: false,
    prefs: Object.assign({ island: true, islandOverlay: true, floatMini: true, waveAnim: true, haptic: true }, LS.get('vb_m_prefs', {})),
  };

  const audio = new Audio();
  audio.preload = 'auto';
  let hls = null;
  let searchTimer = null;
  let cloudPushTimer = null;
  let toastTimer = null;

  /* ---------------- API ---------------- */
  async function apiGet(path) {
    const r = await fetch(apiUrl(path), { headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }
  async function apiPost(path, body) {
    const r = await fetch(apiUrl(path), { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body || {}) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }

  /* ---------------- Library sync ---------------- */
  function saveLib() {
    LS.set('vb_m_library', state.library);
    queueCloudPush();
  }
  function queueCloudPush() {
    if (!state.token) return;
    if (cloudPushTimer) clearTimeout(cloudPushTimer);
    cloudPushTimer = setTimeout(pushCloudLibrary, 1500);
  }
  async function pushCloudLibrary() {
    if (!state.token) return;
    try {
      await apiPost('/m/api/sync?token=' + encodeURIComponent(state.token), { library: state.library });
    } catch {}
  }
  function mergeLib(a, b) {
    const out = normalizeLib(a);
    const other = normalizeLib(b);
    const likedIds = new Set(out.liked.map((t) => t.id));
    for (const t of other.liked) if (!likedIds.has(t.id)) { likedIds.add(t.id); out.liked.push(t); }
    const plIds = new Set(out.playlists.map((p) => p.id));
    for (const p of other.playlists) if (!plIds.has(p.id)) out.playlists.push(p);
    const recIds = new Set(out.recent.map((t) => t.id));
    for (const t of other.recent) if (!recIds.has(t.id)) { recIds.add(t.id); out.recent.push(t); }
    out.recent = out.recent.slice(0, 60);
    const hist = out.searchHistory.slice();
    for (const h of other.searchHistory) if (!hist.includes(h)) hist.push(h);
    out.searchHistory = hist.slice(0, 12);
    return out;
  }
  async function pullCloudLibrary() {
    if (!state.token) return;
    try {
      const r = await apiGet('/m/api/sync?token=' + encodeURIComponent(state.token));
      if (r && r.ok) {
        state.library = mergeLib(state.library, r.library || {});
        LS.set('vb_m_library', state.library);
        await pushCloudLibrary();
        render();
      }
    } catch {}
  }

  /* ---------------- Helpers ---------------- */
  function fmtDur(sec) {
    sec = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m + ':' + String(s).padStart(2, '0');
  }
  function sourceName(s) {
    return { soundcloud: 'SoundCloud', zade: 'Zade', jamendo: 'Jamendo', archive: 'Archive', audius: 'Audius', local: 'Файл' }[s] || 'VexBeat';
  }
  function coverHtml(t) {
    const initial = String(t.title || t.artist || 'V').trim().charAt(0).toUpperCase() || 'V';
    const img = t.cover ? `<img src="${esc(t.cover)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : '';
    return `${img}<span class="cover-fallback">${esc(initial)}</span>`;
  }
  function toast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2400);
  }
  function isLiked(id) {
    return state.library.liked.some((t) => t.id === id);
  }
  function plusActive(u) {
    if (!u) return false;
    if (u.plan === 'pro') return true;
    if (u.plan !== 'plus') return false;
    if (u.plusUntil && Number(u.plusUntil) > 0 && Number(u.plusUntil) < Date.now()) return false;
    return true;
  }
  function isPlusUser() {
    return plusActive(state.user);
  }
  function syncPlusClass() {
    try { document.body.classList.toggle('is-plus', isPlusUser()); } catch {}
  }
  function addRecent(t) {
    state.library.recent = [t, ...state.library.recent.filter((x) => x.id !== t.id)].slice(0, 60);
    saveLib();
  }

  /* ---------------- Playback ---------------- */
  async function playQueue(list, idx) {
    if (!list || !list.length) return;
    state.queue = list.slice();
    state.idx = Math.max(0, Math.min(list.length - 1, idx || 0));
    await playCurrent();
  }
  async function playCurrent() {
    const track = state.queue[state.idx];
    if (!track) return;
    state.current = track;
    state.loadingTrack = true;
    state.lyrics = { open: false, key: '', loading: false, data: null, error: '', lines: null, active: -1 };
    renderMini();
    renderSheet();
    try {
      let t = track;
      try {
        const res = await apiPost('/m/api/resolve', { track });
        if (res && res.track) t = res.track;
      } catch {}
      state.current = t;
      const hlsUrl = t.hlsUrl || '';
      const url = t.url || t.streamUrl || t.previewUrl || '';
      if (hls) { try { hls.destroy(); } catch {} hls = null; }
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      if (hlsUrl && window.Hls && window.Hls.isSupported()) {
        hls = new window.Hls({ enableWorker: true });
        hls.loadSource(hlsUrl);
        hls.attachMedia(audio);
        hls.on(window.Hls.Events.MANIFEST_PARSED, () => { audio.play().catch(() => {}); });
        hls.on(window.Hls.Events.ERROR, (_, d) => {
          if (d && d.fatal) {
            state.loadingTrack = false;
            toast('Не удалось воспроизвести трек');
            renderMini();
            renderSheet();
          }
        });
      } else if (url) {
        audio.src = url;
        audio.play().catch(() => {});
      } else {
        state.loadingTrack = false;
        toast('Нет доступного потока');
        renderMini();
        renderSheet();
        return;
      }
      addRecent(t);
      state.loadingTrack = false;
      state.playing = true;
      updateMediaSession(t);
      renderMini();
      renderSheet();
      renderTabContent();
    } catch {
      state.loadingTrack = false;
      toast('Ошибка воспроизведения');
      renderMini();
      renderSheet();
    }
  }
  function togglePlay() {
    if (!state.current) return;
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  }
  let waveRefillBusy = false;
  async function refillWave() {
    if (waveRefillBusy) return false;
    waveRefillBusy = true;
    try {
      const res = await apiGet('/m/api/wave?' + waveRequestQuery());
      if (res && res.tracks && res.tracks.length) {
        const have = new Set(state.queue.map((t) => t.id));
        const dislikedIds = (state.disliked && state.disliked.ids) || {};
        const extra = res.tracks.filter((t) => t && t.id && !have.has(t.id) && !(state.banned && state.banned[t.id]) && !dislikedIds[t.id]);
        if (extra.length) { state.queue.push(...extra); return true; }
      }
    } catch {}
    waveRefillBusy = false;
    return false;
  }
  function nextTrack() {
    const q = state.queue || [];
    if (!q.length) return;
    if (state.shuffle && q.length > 1) {
      let n = state.idx;
      for (let i = 0; i < 24 && n === state.idx; i++) n = Math.floor(Math.random() * q.length);
      state.idx = n;
      playCurrent();
      return;
    }
    let n = state.idx;
    for (let i = 0; i < q.length; i++) {
      n = (n + 1) % q.length;
      if (!(state.banned && state.banned[q[n].id])) break;
    }
    const wrapped = n <= state.idx;
    if (wrapped && state.wave) {
      toast('Загружаем следующий трек…');
      refillWave().then(() => {
        let m = state.idx + 1;
        if (m >= state.queue.length) m = 0;
        state.idx = m;
        playCurrent();
      });
      return;
    }
    state.idx = n;
    playCurrent();
  }
  function prevTrack() {
    if (!state.queue.length) return;
    if (audio.currentTime > 4) {
      audio.currentTime = 0;
      return;
    }
    state.idx = (state.idx - 1 + state.queue.length) % state.queue.length;
    playCurrent();
  }
  function updateMediaSession(t) {
    try {
      if ('mediaSession' in navigator) {
        navigator.mediaSession.metadata = new window.MediaMetadata({
          title: t.title || '',
          artist: t.artist || '',
          album: t.album || 'VexBeat',
          artwork: t.cover ? [{ src: t.cover, sizes: '512x512', type: 'image/jpeg' }] : [],
        });
        navigator.mediaSession.setActionHandler('play', () => audio.play().catch(() => {}));
        navigator.mediaSession.setActionHandler('pause', () => audio.pause());
        navigator.mediaSession.setActionHandler('previoustrack', prevTrack);
        navigator.mediaSession.setActionHandler('nexttrack', nextTrack);
        navigator.mediaSession.setActionHandler('seekto', (d) => { if (d && d.seekTime != null) audio.currentTime = d.seekTime; });
      }
    } catch {}
  }
  audio.addEventListener('play', () => { state.playing = true; renderMini(); renderSheet(); renderIsland(); paintMmixControl(); });
  audio.addEventListener('pause', () => { state.playing = false; renderMini(); renderSheet(); renderIsland(); paintMmixControl(); });
  audio.addEventListener('ended', () => {
    if (state.repeat === 'one') { audio.currentTime = 0; audio.play().catch(() => {}); return; }
    nextTrack();
  });
  function seekPctOf(value, dur) {
    const d = Number.isFinite(dur) && dur > 0 ? dur : 0;
    if (!d) return 0;
    return Math.max(0, Math.min(100, (Number(value) || 0) / d * 100));
  }
  function paintSeek(range, pct) {
    if (!range) return;
    range.style.setProperty('--pct', (Math.round(pct * 100) / 100) + '%');
  }
  audio.addEventListener('timeupdate', () => { updateProgressUi(); });
  audio.addEventListener('loadedmetadata', () => { updateProgressUi(); });
  audio.addEventListener('durationchange', () => { updateProgressUi(); });

  /* ---------------- Views ---------------- */
  const SHELVES = [
    { id: 'night', title: 'Ночной город', query: 'synthwave' },
    { id: 'focus', title: 'Для фокуса', query: 'lofi instrumental' },
    { id: 'rhythm', title: 'В ритме', query: 'dance hits' },
    { id: 'slow', title: 'Медленнее', query: 'romantic slow songs' },
  ];
  const MIXES = [
    { id: 'electronic', title: 'Электроника', sub: 'Синты, бас и энергия' },
    { id: 'pop', title: 'Поп', sub: 'Хиты и новинки' },
    { id: 'rock', title: 'Рок', sub: 'Гитары и драйв' },
    { id: 'hiphop', title: 'Хип-хоп', sub: 'Бит и читка' },
    { id: 'jazz', title: 'Джаз', sub: 'Смус и импровизация' },
    { id: 'classical', title: 'Классика', sub: 'Оркестр и фортепиано' },
    { id: 'chill', title: 'Чилл', sub: 'Спокойный лоу-фай' },
    { id: 'workout', title: 'Спорт', sub: 'Ритм для тренировки' },
  ];
  const MEDIA_FILTERS = [
    ['tracks', 'Треки'],
    ['playlists', 'Плейлисты'],
    ['albums', 'Альбомы'],
    ['artists', 'Исполнители'],
    ['all', 'Все'],
  ];
  const ICON2 = {
    lyrics: '<svg viewBox="0 0 24 24"><path d="M9.5 7.5c-2.8 1-4.5 3.2-4.5 6.3V17h5v-5H7.2c.2-1.3 1-2.3 2.3-2.8z"/><path d="M18.5 7.5c-2.8 1-4.5 3.2-4.5 6.3V17h5v-5h-2.8c.2-1.3 1-2.3 2.3-2.8z"/></svg>',
    share: '<svg viewBox="0 0 24 24"><circle cx="18" cy="5.5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="18.5" r="2.6"/><path d="m8.3 10.8 7.4-4.1M8.3 13.2l7.4 4.1"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="m5 12.4 4.2 4.1L19 6.5"/></svg>',
    refresh: '<svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 0 0-14.3-4.2L4 9"/><path d="M4 5v4h4"/><path d="M4 13a8 8 0 0 0 14.3 4.2L20 15"/><path d="M20 19v-4h-4"/></svg>',
    sliders: '<svg viewBox="0 0 24 24"><path d="M4 8h9"/><path d="M18 8h2"/><circle cx="15.5" cy="8" r="2.2"/><path d="M4 16h4"/><path d="M13 16h7"/><circle cx="10.5" cy="16" r="2.2"/></svg>',
    grid: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/></svg>',
    dots: '<svg viewBox="0 0 24 24"><circle cx="12" cy="5.5" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="18.5" r="1.6" fill="currentColor" stroke="none"/></svg>',
    queue: '<svg viewBox="0 0 24 24"><path d="M4 7h11M4 12h11M4 17h6"/><path d="M15 14.5v7l5.5-3.5z" fill="currentColor" stroke="none"/></svg>',
    repeat: '<svg viewBox="0 0 24 24"><path d="M4 12V9.5A3.5 3.5 0 0 1 7.5 6H18"/><path d="m15.5 3.5 2.8 2.5-2.8 2.5"/><path d="M20 12v2.5a3.5 3.5 0 0 1-3.5 3.5H6"/><path d="m8.5 20.5-2.8-2.5 2.8-2.5"/></svg>',
    repeatOne: '<svg viewBox="0 0 24 24"><path d="M4 12V9.5A3.5 3.5 0 0 1 7.5 6H18"/><path d="m15.5 3.5 2.8 2.5-2.8 2.5"/><path d="M20 12v2.5a3.5 3.5 0 0 1-3.5 3.5H6"/><path d="m8.5 20.5-2.8-2.5 2.8-2.5"/><path d="M11.4 10.6 12.8 9.6v5"/></svg>',
    shuffle: '<svg viewBox="0 0 24 24"><path d="M4 7h3.2c1.5 0 2.8.7 3.7 2l3.2 5c.9 1.3 2.2 2 3.7 2H20"/><path d="m17 4.5 3 2.5-3 2.5"/><path d="M4 17h3.2c1.1 0 2.1-.4 2.9-1.1"/><path d="M14.6 8.4c.7-.9 1.8-1.4 3-1.4H20"/><path d="m17 19.5 3-2.5-3-2.5"/></svg>',
    thumbDown: '<svg viewBox="0 0 24 24"><path d="M7.5 11.5V20H4.8v-8.5z"/><path d="M7.5 20c1.4 0 2.7.8 3.3 2l.3.6c.2.5 1 .5 1.3 0l1.2-2.2c.4-.7.6-1.4.6-2.2v-1.6l2.9.8a2.1 2.1 0 0 0 2.6-2.1l-.4-4.3A3 3 0 0 0 16.3 8h-3.1l.3-1.9a2 2 0 0 0-3.6-1.6L7.5 8"/></svg>',
    download: '<svg viewBox="0 0 24 24"><path d="M12 4v11"/><path d="m7.5 11 4.5 4.5L16.5 11"/><path d="M5 19.5h14"/></svg>',
    bell: '<svg viewBox="0 0 24 24"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/></svg>',
    palette: '<svg viewBox="0 0 24 24"><path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 2-.8 2-1.8 0-.9-.6-1.4-.6-2.2 0-.9.7-1.5 1.6-1.5h1.9a3.6 3.6 0 0 0 3.6-3.6c0-4.4-3.8-7.9-8.5-7.9z"/><circle cx="8" cy="10" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="7.6" r="1" fill="currentColor" stroke="none"/><circle cx="16" cy="10" r="1" fill="currentColor" stroke="none"/></svg>',
    playCircle: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.6"/><path d="M10.2 8.6v6.8l5.4-3.4z" fill="currentColor" stroke="none"/></svg>',
    app: '<svg viewBox="0 0 24 24"><path d="M4 7h8M16 7h4M4 12h3M11 12h9M4 17h10M18 17h2"/><circle cx="14" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="16" cy="17" r="2"/></svg>',
    bars: '<svg viewBox="0 0 24 24"><path d="M5 20V12M10 20V5M15 20v-9M20 20V9"/></svg>',
    crown: ICON.crown,
    tg: ICON.tg,
    gear: ICON.gear,
    user: ICON.user,
    close: ICON.close,
  };
  const TABS = [
    ['library', 'Медиатека', '<svg viewBox="0 0 24 24"><path d="M5 20V12M10 20V5M15 20v-9M20 20V9"/></svg>'],
    ['wave', 'Моя волна', '<svg viewBox="0 0 24 24"><path d="M5 9v1M9 10v3M13 10.5v4M17 10v3M21 9v1"/></svg>'],
    ['search', 'Поиск', '<svg viewBox="0 0 24 24"><circle cx="10.7" cy="10.7" r="6.6"/><path d="m15.8 15.8 4.7 4.7"/></svg>'],
    ['settings', 'Настройки', '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/><circle cx="12" cy="12" r="7.5"/></svg>'],
  ];

  function chevSvg() { return '<svg class="chev" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>'; }
  function chevDownSvg() { return '<svg class="chev down" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>'; }
  function chevUpSvg() { return '<svg class="chev up" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>'; }

  function allLibraryTracks() {
    const seen = new Set();
    const out = [];
    const push = (arr) => { (arr || []).forEach((t) => { if (t && t.id && !seen.has(t.id)) { seen.add(t.id); out.push(t); } }); };
    push(state.library.liked);
    state.library.playlists.forEach((p) => push(p.tracks));
    push(state.library.recent);
    return out;
  }
  function sortedTracks(list) {
    if (!state.sortAlpha) return list || [];
    return (list || []).slice().sort((a, b) => String(a.title || '').localeCompare(String(b.title || ''), 'ru', { sensitivity: 'base' }));
  }
  function trackCountLabel(n) {
    const m10 = n % 10, m100 = n % 100;
    let w = 'треков';
    if (m10 === 1 && m100 !== 11) w = 'трек';
    else if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) w = 'трека';
    return n + ' ' + w;
  }
  function setBgImage(el, url) {
    if (!el || !url) return;
    el.style.backgroundImage = 'url("' + String(url).replace(/["\\\n\r]/g, (c) => encodeURIComponent(c)) + '")';
  }
  function haptic(ms) {
    if (state.prefs.haptic === false) return;
    try {
      const H = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics;
      if (H) H.impact({ style: (ms || 0) > 10 ? 'MEDIUM' : 'LIGHT' }).catch(() => {});
      else if (navigator.vibrate) navigator.vibrate(ms || 8);
    } catch {}
  }

  /* ---------------- Track rows / tiles ---------------- */
  function trackRowHtml(t, listName, idx, ranked) {
    const liked = isLiked(t.id);
    const active = state.current && state.current.id === t.id;
    const rank = ranked ? `<span class="tr-rank${idx < 3 ? ' top' : ''}">${String(idx + 1).padStart(2, '0')}</span>` : '';
    return `<div class="track-row${active ? ' active' : ''}" data-action="play" data-list="${esc(listName)}" data-idx="${idx}">
      ${rank}<div class="tr-cover">${coverHtml(t)}</div>
      <div class="tr-main"><div class="tr-title">${esc(t.title)}</div><div class="tr-artist">${esc(t.artist)}${t.uncensored ? '<span class="tr-tag">без цензуры</span>' : ''}</div></div>
      <div class="tr-side">
        <button class="row-btn ${liked ? 'on' : ''}" data-action="like" data-id="${esc(t.id)}" aria-label="Мне нравится">${ICON.heart}</button>
        <button class="row-btn" data-action="add-to-playlist" data-id="${esc(t.id)}" aria-label="В плейлист">${ICON.plus}</button>
      </div>
    </div>`;
  }
  function trackListHtml(list, listName, ranked) {
    if (!list || !list.length) return '<div class="empty">Пока пусто</div>';
    return `<div class="track-list">${list.map((t, i) => trackRowHtml(t, listName, i, ranked)).join('')}</div>`;
  }
  function tileGridHtml(list, listName) {
    if (!list || !list.length) return '<div class="empty">Пока пусто</div>';
    return `<div class="tile-grid">${list.map((t, i) => `<button class="tile" data-action="play" data-list="${esc(listName)}" data-idx="${i}">
      <span class="tile-art">${coverHtml(t)}</span>
      <span class="tile-title">${esc(t.title)}</span>
      <span class="tile-sub">${esc(t.artist)}</span>
    </button>`).join('')}</div>`;
  }
  function plCardHtml(p) {
    const first = (p.tracks || []).find((t) => t && t.cover);
    return `<button class="pl-card" data-action="open-playlist" data-id="${esc(p.id)}"><span class="pl-art ${first ? 'has-cover' : ''}">${first ? `<img src="${esc(first.cover)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}<span class="cover-fallback">${esc(String(p.name || 'П').charAt(0).toUpperCase())}</span></span><span class="pl-copy"><b>${esc(p.name)}</b><span>${trackCountLabel(p.tracks.length)}</span></span>${chevSvg()}</button>`;
  }
  function findTrackById(id) {
    const lists = [
      state.search && state.search.tracks ? state.search.tracks : [],
      state.wave && state.wave.tracks ? state.wave.tracks : [],
      state.queue || [],
      allLibraryTracks(),
      state.library.liked,
      state.library.recent,
      ...state.library.playlists.map((p) => p.tracks || []),
    ];
    for (const arr of lists) {
      const t = arr.find((x) => x && x.id === id);
      if (t) return t;
    }
    return null;
  }
  function listByName(name) {
    if (name === 'libtracks') return sortedTracks(allLibraryTracks());
    if (name === 'recent') return sortedTracks(state.library.recent);
    if (name === 'liked') return sortedTracks(state.library.liked);
    if (name === 'search') return (state.search && state.search.tracks) || [];
    if (name === 'wave') return (state.wave && state.wave.tracks) || [];
    if (name === 'queue') return state.queue;
    if (name.startsWith('album:')) return sortedTracks(allLibraryTracks().filter((t) => (t.album || 'Без альбома') === name.slice(6)));
    if (name.startsWith('artist:')) return sortedTracks(allLibraryTracks().filter((t) => (t.artist || 'Неизвестный исполнитель') === name.slice(7)));
    if (name.startsWith('pl:')) {
      const p = state.library.playlists.find((x) => x.id === name.slice(3));
      return p ? p.tracks : [];
    }
    return [];
  }

  /* ---------------- Top bar ---------------- */
  function topbarInner(tab) {
    if (tab === 'library') {
      return `<h1 class="top-title">Медиатека</h1>
        <div class="top-pill">
          <button class="circle-btn" data-action="tab" data-tab="search" aria-label="Поиск">${ICON.search}</button>
          <button class="circle-btn" data-action="new-playlist" aria-label="Новый плейлист">${ICON.plus}</button>
        </div>`;
    }
    if (tab === 'search') {
      return `<h1 class="top-title">Поиск</h1>
        <button class="circle-btn" data-action="open-telegram" aria-label="Чат в Telegram">${ICON2.tg}</button>`;
    }
    if (tab === 'settings') {
      return `<h1 class="top-title">Настройки</h1>
        <button class="circle-btn" data-action="open-notifications" aria-label="Уведомления">${ICON2.bell}</button>`;
    }
    if (tab === 'profile') {
      return `<button class="circle-btn sm" data-action="back-settings" aria-label="Назад">${ICON.back}</button>
        <h1 class="top-title" style="flex:1">Профиль</h1><span style="width:44px"></span>`;
    }
    return '';
  }

  /* ---------------- Library ---------------- */
  function libraryTracksHtml() {
    const all = sortedTracks(allLibraryTracks());
    if (!all.length) return '<div class="empty">Пока нет треков.<br>Лайкай песни и добавляй их в плейлисты — они появятся здесь.</div>';
    return state.mediaView === 'list' ? trackListHtml(all, 'libtracks') : tileGridHtml(all, 'libtracks');
  }
  function libraryPlaylistsHtml() {
    const lib = state.library;
    const first = lib.liked.find((t) => t && t.cover);
    return `
      <button class="like-tile" data-action="open-media-sub" data-sub="liked">
        <span class="like-art ${first ? 'has-cover' : ''}">${first ? `<img src="${esc(first.cover)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}<span class="cover-fallback">♥</span></span>
        <span class="like-txt"><b>Мне нравится</b><span>${lib.liked.length ? trackCountLabel(lib.liked.length) : 'Пока пусто'}</span></span>
        ${chevSvg()}
      </button>
      <button class="quick-row" data-action="open-media-sub" data-sub="recent"><span class="qr-txt">Недавнее</span><span class="muted">${lib.recent.length}</span>${chevSvg()}</button>
      <div class="section-head" style="margin-top:18px"><h2 class="section-title">Плейлисты</h2><button class="section-link" data-action="new-playlist">+ Новый</button></div>
      ${lib.playlists.length ? `<div class="pl-list">${lib.playlists.map(plCardHtml).join('')}</div>` : '<div class="empty">Плейлистов пока нет.<br>Создай первый кнопкой «+» справа сверху.</div>'}`;
  }
  function libraryAlbumsHtml() {
    const map = new Map();
    allLibraryTracks().forEach((t) => {
      const key = t.album || 'Без альбома';
      if (!map.has(key)) map.set(key, { name: key, artist: t.artist || '', cover: t.cover || '', count: 0 });
      const a = map.get(key);
      a.count++;
      if (!a.cover && t.cover) a.cover = t.cover;
    });
    const albums = Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    if (!albums.length) return '<div class="empty">Альбомов пока нет.<br>Они появятся из метаданных треков, которые ты слушаешь.</div>';
    return `<div class="tile-grid">${albums.map((a) => `<button class="tile" data-action="open-media-sub" data-sub="album:${esc(a.name)}">
      <span class="tile-art ${a.cover ? 'has-cover' : ''}">${a.cover ? `<img src="${esc(a.cover)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}<span class="cover-fallback">${esc(a.name.charAt(0).toUpperCase())}</span></span>
      <span class="tile-title">${esc(a.name)}</span><span class="tile-sub">${esc(a.artist)} · ${trackCountLabel(a.count)}</span></button>`).join('')}</div>`;
  }
  function libraryArtistsHtml() {
    const map = new Map();
    allLibraryTracks().forEach((t) => {
      const key = t.artist || 'Неизвестный исполнитель';
      if (!map.has(key)) map.set(key, { name: key, cover: t.cover || '', count: 0 });
      const a = map.get(key);
      a.count++;
      if (!a.cover && t.cover) a.cover = t.cover;
    });
    const artists = Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    if (!artists.length) return '<div class="empty">Исполнителей пока нет.<br>Слушай и лайкай треки — здесь появятся твои артисты.</div>';
    return `<div class="artist-grid">${artists.map((a) => `<button class="artist-card" data-action="open-media-sub" data-sub="artist:${esc(a.name)}">
      <span class="artist-art ${a.cover ? 'has-cover' : ''}">${a.cover ? `<img src="${esc(a.cover)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}<span class="cover-fallback">${esc(a.name.charAt(0).toUpperCase())}</span></span>
      <span class="artist-name">${esc(a.name)}</span></button>`).join('')}</div>`;
  }
  function greetingNow() {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) return 'Доброе утро';
    if (h >= 12 && h < 18) return 'Добрый день';
    if (h >= 18 && h < 23) return 'Добрый вечер';
    return 'Доброй ночи';
  }
  function hShelfHtml(list, listName) {
    return `<div class="h-scroll">${list.map((t, i) => `<button class="hcard" data-action="play" data-list="${esc(listName)}" data-idx="${i}">
      <span class="hcard-art">${coverHtml(t)}</span>
      <span class="hcard-title">${esc(t.title)}</span>
      <span class="hcard-sub">${esc(t.artist)}</span>
    </button>`).join('')}</div>`;
  }
  function libraryAllHtml() {
    const lib = state.library;
    const all = allLibraryTracks();
    const first = lib.liked.find((t) => t && t.cover) || all.find((t) => t && t.cover);
    const who = state.user && state.user.name ? String(state.user.name).split(' ')[0] : '';
    const recentSorted = sortedTracks(lib.recent);
    return `
      <div class="ym-greet">
        <h1 class="ym-hello">${greetingNow()}</h1>
        <p class="ym-sub">${who ? esc(who) + ', что' : 'Что'} послушаем?</p>
      </div>
      <button class="ym-wave" data-action="start-wave">
        <span class="ym-wave-ico">${ICON.wave}</span>
        <span class="ym-wave-copy"><b>Моя волна</b><span>Персональный поток по твоим прослушиваниям</span></span>
        <span class="ym-wave-play">${ICON.play}</span>
      </button>
      <button class="like-tile ym-liked" data-action="open-media-sub" data-sub="liked">
        <span class="like-art ${first ? 'has-cover' : ''}">${first ? `<img src="${esc(first.cover)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}<span class="cover-fallback">♥</span></span>
        <span class="like-txt"><b>Мне нравится</b><span>${lib.liked.length ? trackCountLabel(lib.liked.length) : 'Пока пусто — жми ♥ на треках'}</span></span>
        ${chevSvg()}
      </button>
      ${all.length ? `<button class="quick-row ym-playall" data-action="play-list" data-list="libtracks"><span class="qr-ico">${ICON.play}</span><span class="qr-txt">Слушать всё</span><span class="muted">${all.length}</span>${chevSvg()}</button>` : ''}
      ${recentSorted.length ? `<section class="section"><div class="section-head"><h2 class="section-title">Недавнее</h2><button class="section-link" data-action="open-media-sub" data-sub="recent">Всё</button></div>${hShelfHtml(recentSorted.slice(0, 15), 'recent')}</section>` : ''}
      ${lib.playlists.length ? `<section class="section"><div class="section-head"><h2 class="section-title">Плейлисты</h2><button class="section-link" data-action="new-playlist">+ Новый</button></div><div class="pl-list">${lib.playlists.map(plCardHtml).join('')}</div></section>` : ''}
      <section class="section">
        <div class="section-head"><h2 class="section-title">Ещё</h2></div>
        <button class="quick-row" data-action="open-media-sub" data-sub="playlists"><span class="qr-txt">Плейлисты</span><span class="muted">${lib.playlists.length}</span>${chevSvg()}</button>
        <button class="quick-row" data-action="import-music"><span class="qr-ico">${ICON2.download}</span><span class="qr-txt">Импорт музыки</span>${chevSvg()}</button>
      </section>`;
  }
  function renderSubView(title, list, listName, extra) {
    return `
      <div class="sub-head"><button class="sub-back" data-action="media-back" aria-label="Назад">${ICON.back}</button><h1 class="page-title">${esc(title)}</h1></div>
      ${extra || ''}
      ${trackListHtml(list, listName)}`;
  }
  function renderLibrary() {
    const lib = state.library;
    if (state.playlistId) {
      const p = lib.playlists.find((x) => x.id === state.playlistId);
      if (!p) { state.playlistId = null; return renderLibrary(); }
      return renderSubView(p.name, p.tracks, 'pl:' + p.id, `
        <div class="pl-actions" style="display:flex;gap:8px;margin-bottom:12px">
          <button class="btn btn-primary" style="flex:1" data-action="play-playlist" data-id="${esc(p.id)}">${ICON.play} Слушать</button>
          <button class="btn btn-ghost" data-action="delete-playlist" data-id="${esc(p.id)}">Удалить</button>
        </div>`);
    }
    if (state.mediaSub) {
      const sub = state.mediaSub;
      if (sub === 'liked') {
        return renderSubView('Мне нравится', sortedTracks(lib.liked), 'liked', `<button class="btn btn-primary btn-block" style="margin-bottom:14px" data-action="play-list" data-list="liked">${ICON.play} Слушать всё</button>`);
      }
      if (sub === 'recent') {
        return renderSubView('Недавнее', sortedTracks(lib.recent), 'recent');
      }
      if (sub === 'playlists') {
        return `
          <div class="sub-head"><button class="sub-back" data-action="media-back" aria-label="Назад">${ICON.back}</button><h1 class="page-title">Плейлисты</h1></div>
          <button class="btn btn-ghost btn-block" data-action="new-playlist" style="margin-bottom:14px">${ICON.plus} Новый плейлист</button>
          ${lib.playlists.length ? `<div class="pl-list">${lib.playlists.map(plCardHtml).join('')}</div>` : '<div class="empty">Плейлистов пока нет</div>'}`;
      }
      if (sub.startsWith('album:')) {
        const name = sub.slice(6);
        const list = sortedTracks(allLibraryTracks().filter((t) => (t.album || 'Без альбома') === name));
        const artist = (list[0] && list[0].artist) || '';
        return renderSubView(name, list, 'album:' + name, `<p class="muted" style="margin:-6px 0 12px">${esc(artist)} · ${trackCountLabel(list.length)}</p><button class="btn btn-primary btn-block" style="margin-bottom:12px" data-action="play-list" data-list="album:${esc(name)}">${ICON.play} Слушать альбом</button>`);
      }
      if (sub.startsWith('artist:')) {
        const name = sub.slice(7);
        const list = sortedTracks(allLibraryTracks().filter((t) => (t.artist || 'Неизвестный исполнитель') === name));
        return renderSubView(name, list, 'artist:' + name, `<p class="muted" style="margin:-6px 0 12px">${trackCountLabel(list.length)}</p><button class="btn btn-primary btn-block" style="margin-bottom:12px" data-action="play-list" data-list="artist:${esc(name)}">${ICON.play} Слушать исполнителя</button>`);
      }
      state.mediaSub = '';
    }
    const filter = state.mediaFilter || 'all';
    const label = (MEDIA_FILTERS.find(([id]) => id === filter) || MEDIA_FILTERS[4])[1];
    const menu = state.filterOpen
      ? `<div class="filter-menu" role="menu">${MEDIA_FILTERS.map(([id, name]) => `<button class="filter-opt ${filter === id ? 'on' : ''}" data-action="media-filter" data-filter="${id}" role="menuitemradio" aria-checked="${filter === id}"><span>${name}</span>${filter === id ? ICON2.check : ''}</button>`).join('')}</div>`
      : '';
    let body = '';
    if (filter === 'tracks') body = libraryTracksHtml();
    else if (filter === 'playlists') body = libraryPlaylistsHtml();
    else if (filter === 'albums') body = libraryAlbumsHtml();
    else if (filter === 'artists') body = libraryArtistsHtml();
    else body = libraryAllHtml();
    return `
      <div class="media-bar">
        <div class="media-left">
          <button class="pill-btn" data-action="toggle-filter" aria-haspopup="menu" aria-expanded="${state.filterOpen ? 'true' : 'false'}">${label}${state.filterOpen ? chevUpSvg() : chevDownSvg()}</button>
          ${menu}
        </div>
        <div class="view-pill">
          <button class="view-btn ${state.mediaView === 'grid' ? '' : 'dim'}" data-action="media-view" aria-label="Вид плиткой или списком">${ICON2.grid}</button>
          <span class="view-sep"></span>
          <button class="view-btn ${state.sortAlpha ? '' : 'dim'}" data-action="media-sort" aria-label="Сортировка по алфавиту">${ICON2.sliders}</button>
        </div>
      </div>
      ${body}`;
  }

  /* ---------------- Search ---------------- */
  function searchResultsHtml() {
    const res = state.search;
    const tracks = res && Array.isArray(res.tracks) ? res.tracks : [];
    const hist = state.library.searchHistory;
    const covers = state.shelfCovers || {};
    const shelves = SHELVES.map((s) => {
      const c = covers[s.id];
      return `<button class="shelf-item" data-action="search-shelf" data-query="${esc(s.query)}">
        <span class="shelf-art ${c ? 'has-cover' : ''}">${c ? `<img src="${esc(c)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}<span class="cover-fallback">${esc(s.title)}</span></span>
        <span class="shelf-name">${esc(s.title)}</span></button>`;
    }).join('');
    const mixes = MIXES.map((m) => `<button class="pl-card" data-action="start-mix" data-mood="${m.id}"><span class="pl-art"><span class="cover-fallback">${esc(m.title.charAt(0).toUpperCase())}</span></span><span class="pl-copy"><b>${esc(m.title)}</b><span>${esc(m.sub)}</span></span>${chevSvg()}</button>`).join('');
    return `
      ${state.q && state.searchLoading ? '<div class="notice"><span class="spinner"></span> Ищем…</div>' : ''}
      ${state.q && state.searchError && !tracks.length ? `<div class="notice">Не удалось выполнить поиск: ${esc(state.searchError)}</div>` : ''}
      ${state.q && !state.searchLoading && !tracks.length && !state.searchError ? '<div class="empty">Ничего не найдено. Попробуй другой запрос.</div>' : ''}
      ${tracks.length ? `<div class="section-head" style="margin-bottom:4px"><span class="muted">Найдено ${tracks.length}</span></div>${trackListHtml(tracks, 'search')}` : ''}
      ${!state.q ? `
        ${hist.length ? `<div class="chips hist-row">${hist.map((x) => `<button class="chip" data-action="search-query" data-query="${esc(x)}">${esc(x)}</button>`).join('')}</div>` : ''}
        <section class="section" style="${hist.length ? '' : 'margin-top:0'}">
          <div class="section-head"><h2 class="section-title">Что послушать</h2></div>
          <div class="shelf-grid">${shelves}</div>
        </section>
        <section class="section">
          <div class="section-head"><h2 class="section-title">Подборки</h2><button class="refresh-btn ${state.shelfBusy ? 'spin' : ''}" data-action="mixes-refresh" aria-label="Обновить подборки">${ICON2.refresh}</button></div>
          <button class="build-row" data-action="open-wave-settings">${ICON.plus}<span>Что собрать?</span>${chevSvg()}</button>
          <div class="pl-list">${mixes}</div>
        </section>` : ''}`;
  }
  function renderSearch() {
    return `
      <div class="search-box">
        ${ICON.search}
        <input id="searchInput" type="search" inputmode="search" enterkeyhint="search" placeholder="Треки, артисты, альбомы" value="${esc(state.q)}" autocomplete="off" autocapitalize="off" spellcheck="false" />
        <button class="search-clear" id="searchClear" data-action="clear-search" aria-label="Очистить" style="${state.q ? '' : 'display:none'}">×</button>
      </div>
      <div id="searchResults">${searchResultsHtml()}</div>`;
  }

  /* ---------------- MMIX (Моя волна) ---------------- */
  function renderMmix() {
    const t = state.current;
    const moodLabel = (MOODS.find(([id]) => id === state.waveMood) || MOODS[0])[1];
    const pillLabel = state.waveMood === 'auto' ? wavePeriodLabel() : 'Волна · ' + moodLabel;
    const cover = t
      ? `<div class="mmix-cover ${t.cover ? '' : 'no-cover'}" data-action="open-sheet" role="button" aria-label="Открыть плеер">${coverHtml(t)}</div>`
      : `<button class="mmix-cover no-cover mmix-start" data-action="wave-main" aria-label="Запустить волну">${ICON.wave}</button>`;
    const title = t ? t.title : 'Моя волна';
    const waveSeeds = state.wave && state.wave.seeds ? state.wave.seeds : null;
    const tasteBits = waveSeeds ? [...(waveSeeds.artists || []).slice(0, 2), ...(waveSeeds.tags || []).slice(0, 2)] : [];
    const artist = t ? t.artist : (tasteBits.length ? 'По твоим прослушиваниям: ' + tasteBits.join(', ') : 'Подберём треки под настроение');
    const liked = t && isLiked(t.id);
    const avatar = state.user && state.user.avatar
      ? `<img src="${esc(state.user.avatar)}" alt="" referrerpolicy="no-referrer">`
      : ICON.user;
    return `<section class="mmix${state.loadingTrack ? ' is-loading' : ''}" aria-label="Моя волна">
      <canvas id="waveCanvas" class="mmix-canvas" aria-hidden="true"></canvas>
      <div class="mmix-top">
        <button class="circle-btn" data-action="open-profile" aria-label="Профиль">${avatar}</button>
        <button class="mmix-pill" data-action="open-wave-settings" aria-label="Настроить волну"><span>${esc(pillLabel)}</span>${ICON.close}</button>
        <button class="circle-btn" data-action="open-wave-settings" aria-label="Настройки микса">${ICON2.sliders}</button>
      </div>
      <div class="mmix-body">
        ${cover}
        <h1 class="mmix-title">${esc(title)}</h1>
        <div class="mmix-artist">${esc(artist)}</div>
        ${!t ? '<button class="mmix-hint mmix-start" data-action="wave-main">Нажми, чтобы собрать волну</button>' : ''}
      </div>
      <div class="mmix-controls">
        <button class="mmix-side" data-action="wave-dislike" aria-label="Не нравится">${ICON2.thumbDown}</button>
        <button class="mmix-main" data-action="wave-main" aria-label="Играть или пауза">${state.loadingTrack ? '<span class="spinner"></span>' : t ? (state.playing ? ICON.pause : ICON.play) + `<span class="mmix-time" id="mmixTime">${fmtDur(audio.currentTime || 0)}</span>` : '<span class="mmix-time">Запустить</span>'}</button>
        <button class="mmix-side ${liked ? 'on' : ''}" data-action="wave-like" aria-label="Мне нравится">${ICON.heart}</button>
      </div>
    </section>`;
  }
  function paintMmixControl() {
    const btn = $('.mmix-main');
    if (!btn) return;
    const t = state.current;
    btn.innerHTML = state.loadingTrack
      ? '<span class="spinner"></span>'
      : t
        ? (state.playing ? ICON.pause : ICON.play) + `<span class="mmix-time" id="mmixTime">${fmtDur(audio.currentTime || 0)}</span>`
        : '<span class="mmix-time">Запустить</span>';
    const like = $('.mmix-side[data-action="wave-like"]');
    if (like && t) like.classList.toggle('on', isLiked(t.id));
  }

  /* ---------------- Profile ---------------- */
  function renderProfile() {
    const u = state.user;
    const plus = isPlusUser();
    const untilLabel = u && u.plusUntil ? new Date(u.plusUntil).toLocaleDateString('ru-RU') : '';
    const subValue = plus ? (u.plan === 'pro' ? 'PRO · навсегда' : 'PLUS до ' + untilLabel) : 'Free';
    const subRow = `<button class="list-row" data-action="open-plus"><span class="list-ico">${ICON.crown}</span><span class="list-label">Подписка</span><span class="list-val ${plus ? 'gold' : ''}">${esc(subValue)}</span></button>`;
    const tgRow = `<button class="list-row" data-action="open-telegram"><span class="list-ico">${ICON.tg}</span><span class="list-label">Telegram-канал</span><span class="list-val">@vexbeeaat</span></button>`;
    if (u) {
      const plan = plus ? (u.plan === 'pro' ? 'PRO' : 'PLUS') : 'FREE';
      const syncRow = `<button class="list-row" data-action="sync-now"><span class="list-ico">${ICON.check}</span><span class="list-label">Библиотека синхронизируется</span><span class="list-val">Android · iPhone · ПК</span></button>`;
      const googleBadge = /@gmail\.com$/i.test(String(u.email || '')) ? '<span class="pf-provider">Google</span>' : '';
      return `
        <div class="pf-card">
          <div class="pf-avatar ${u.avatar ? 'has-photo' : ''}">${u.avatar ? `<img src="${esc(u.avatar)}" alt="" referrerpolicy="no-referrer">` : esc(String(u.name || 'V').charAt(0).toUpperCase())}</div>
          <h2 class="pf-name">${esc(u.name || 'Слушатель')}</h2>
          <div class="pf-email">${esc(u.email || '')}${googleBadge}</div>
          <span class="pf-badge ${plus ? 'plus' : ''}">${plan}${u.isAdmin ? ' · ADMIN' : ''}</span>
        </div>
        <div class="pf-stats">
          <div class="pf-stat"><b>${state.library.liked.length}</b><span>любимых</span></div>
          <div class="pf-stat"><b>${state.library.playlists.length}</b><span>плейлистов</span></div>
          <div class="pf-stat"><b>${state.library.recent.length}</b><span>в истории</span></div>
        </div>
        <div class="list-group">
          ${subRow}
          ${syncRow}
          ${tgRow}
          <button class="list-row list-danger" data-action="logout-cloud"><span class="list-label">Выйти из аккаунта</span></button>
        </div>`;
    }
    const isLogin = state.profileMode !== 'register';
    const googleLabel = googleBusy
      ? (IS_NATIVE && state.info && state.info.googleAndroid ? 'Вход через Google…' : 'Подтверди вход на компьютере…')
      : 'Войти через Google';
    return `
      <div class="pf-card pf-auth">
        <h2 class="pf-auth-title">${isLogin ? 'Вход в аккаунт' : 'Новый аккаунт'}</h2>
        <p class="muted" style="margin:0 0 16px">Один аккаунт для Android, iPhone и компьютера. Лайки и плейлисты синхронизируются.</p>
        <button class="btn btn-google btn-block" type="button" data-action="google-login" ${state.profileBusy ? 'disabled' : ''}>${ICON.google}<span>${esc(googleLabel)}</span></button>
        ${googleBusy ? '<button class="link-btn" type="button" data-action="google-cancel" style="margin-top:8px">Отменить</button>' : ''}
        <div class="auth-or"><span>или по email</span></div>
        <form id="authForm" autocomplete="on" novalidate>
          ${isLogin ? '' : '<div class="field"><label for="pfName">Имя или ник</label><input id="pfName" type="text" maxlength="40" autocomplete="nickname" /></div>'}
          <div class="field"><label for="pfEmail">Email</label><input id="pfEmail" type="email" inputmode="email" autocomplete="email" /></div>
          <div class="field"><label for="pfPass">Пароль</label><input id="pfPass" type="password" autocomplete="${isLogin ? 'current-password' : 'new-password'}" /></div>
          ${state.profileError ? `<div class="form-error">${esc(state.profileError)}</div>` : ''}
          <button class="btn btn-primary btn-block" type="submit" ${state.profileBusy ? 'disabled' : ''}>${state.profileBusy ? 'Подождите…' : isLogin ? 'Войти' : 'Зарегистрироваться'}</button>
        </form>
        <div style="text-align:center"><button class="link-btn" data-action="profile-mode">${isLogin ? 'Нет аккаунта? Регистрация' : 'Уже есть аккаунт? Войти'}</button></div>
        ${!state.info.hasCloud ? '<p class="muted" style="margin-top:8px">Облако сейчас недоступно — работает локальная библиотека на этом устройстве.</p>' : ''}
      </div>
      <div class="list-group">${subRow}${tgRow}</div>`;
  }

  /* ---------------- Settings ---------------- */
  function renderSettings() {
    const u = state.user;
    const plus = isPlusUser();
    const untilLabel = u && u.plusUntil ? new Date(u.plusUntil).toLocaleDateString('ru-RU') : '';
    const subText = plus
      ? (u.plan === 'pro' ? 'Pro навсегда · все возможности открыты' : `Активна до ${untilLabel}`)
      : 'Золотой акцент, снятие цензуры и офлайн';
    const avatarArt = u && u.avatar ? `<img src="${esc(u.avatar)}" alt="" referrerpolicy="no-referrer">` : (u ? esc(String(u.name || 'V').charAt(0).toUpperCase()) : ICON.user);
    return `
      <button class="set-avatar" data-action="open-profile">
        <span class="set-avatar-art ${u && u.avatar ? 'has-photo' : ''}">${avatarArt}</span>
        <span class="set-avatar-copy"><b>${u ? esc(u.name || 'Слушатель') : 'Гость'}</b><span>${u ? 'Профиль' : 'Войти в аккаунт'}</span></span>
        ${chevSvg()}
      </button>
      <button class="set-sub-card ${plus ? 'plus-on' : ''}" data-action="open-plus">
        <span class="sub-logo">V+</span>
        <span class="sub-copy"><b>Подписка VexBeat Plus</b><span>${esc(subText)}</span></span>
        ${chevSvg()}
      </button>
      <button class="set-row" data-action="open-plus">
        <span class="set-row-ico">${ICON2.crown}</span>
        <span class="set-row-copy"><b>Возможности Plus</b><span>Звук, обложка и акцент</span></span>
        ${chevSvg()}
      </button>
      <button class="set-row" data-action="open-telegram">
        <span class="set-row-ico">${ICON.tg}</span>
        <span class="set-row-copy"><b>Telegram</b><span>Канал @vexbeeaat</span></span>
        ${chevSvg()}
      </button>
      <div class="set-sec-title">Персонализация</div>
      <button class="set-row" data-action="open-setting" data-modal="design">
        <span class="set-row-ico">${ICON2.palette}</span>
        <span class="set-row-copy"><b>Оформление</b><span>Тема, цвета и текст</span></span>
        ${chevSvg()}
      </button>
      <button class="set-row" data-action="open-setting" data-modal="players">
        <span class="set-row-ico">${ICON2.playCircle}</span>
        <span class="set-row-copy"><b>Плееры</b><span>Обложка и мини-плеер</span></span>
        ${chevSvg()}
      </button>
      <button class="set-row" data-action="open-setting" data-modal="app">
        <span class="set-row-ico">${ICON2.app}</span>
        <span class="set-row-copy"><b>Приложение</b><span>Язык, анимации и вибрация</span></span>
        ${chevSvg()}
      </button>
      <div class="set-sec-title">Музыка</div>
      <button class="set-row slim" data-action="open-wave-settings">
        <span class="set-row-ico">${ICON2.sliders}</span>
        <span class="set-row-copy"><b>Настроить микс</b></span>
        ${chevSvg()}
      </button>
      <button class="set-row slim" data-action="open-setting" data-modal="taste">
        <span class="set-row-ico">${ICON.heart}</span>
        <span class="set-row-copy"><b>Музыкальный вкус</b></span>
        ${chevSvg()}
      </button>
      <button class="set-row slim" data-action="open-setting" data-modal="stats">
        <span class="set-row-ico">${ICON2.bars}</span>
        <span class="set-row-copy"><b>Статистика</b></span>
        ${chevSvg()}
      </button>
      ${IS_NATIVE ? `<button class="set-row slim" data-action="open-setting" data-modal="server"><span class="set-row-ico">${ICON2.refresh}</span><span class="set-row-copy"><b>Сервер VexBeat</b></span><span class="list-val">${esc(serverBase() || 'не задан')}</span>${chevSvg()}</button>` : ''}
      ${u ? `<button class="set-row slim" data-action="logout-cloud"><span class="set-row-copy" style="color:#ff8a8a"><b>Выйти из аккаунта</b></span></button>` : ''}
      <p class="set-foot">VexBeat · ${IS_NATIVE ? 'Android' : 'мобильная версия'}${state.info && state.info.version ? ' ' + esc(state.info.version) : ''}</p>`;
  }
  function prefSwitch(key, title, sub) {
    const on = state.prefs[key] !== false;
    return `<label class="toggle-row"><span class="toggle-copy"><b>${esc(title)}</b><span>${esc(sub)}</span></span><span class="switch"><input type="checkbox" data-pref="${key}" ${on ? 'checked' : ''}><i></i></span></label>`;
  }
  function statRow(title, sub) {
    return `<div class="toggle-row"><span class="toggle-copy"><b>${esc(title)}</b><span>${esc(sub)}</span></span></div>`;
  }
  function openSettingModal(kind) {
    const u = state.user;
    const plus = isPlusUser();
    if (kind === 'design') {
      openModal(`<h3 class="modal-title">Оформление</h3>
        ${statRow('Тёмная тема', 'Фирменная чёрная тема VexBeat под OLED-экраны')}
        ${statRow('Крупная типографика', 'Unbounded для заголовков, Manrope для текста')}
        <div class="toggle-row"><span class="toggle-copy"><b>Золотой акцент Plus</b><span>${plus ? 'Включён: прогресс, островок и активные элементы — золотые' : 'Доступен в подписке VexBeat Plus'}</span></span><span class="list-val ${plus ? 'gold' : ''}">${plus ? 'вкл' : 'Plus'}</span></div>
        <button class="btn ${plus ? 'btn-ghost' : 'btn-primary'} btn-block modal-close" data-action="open-plus">${ICON2.crown} ${plus ? 'Управление подпиской' : 'Оформить Plus'}</button>
        <button class="btn btn-ghost btn-block" data-action="close-modal" style="margin-top:8px">Закрыть</button>`);
      return;
    }
    if (kind === 'players') {
      openModal(`<h3 class="modal-title">Плееры</h3>
        ${prefSwitch('island', 'Островок плеера', IS_NATIVE && NativeIsland.available ? 'Пилюля с обложкой и эквалайзером вверху экрана' : 'Пилюля с обложкой и эквалайзером сверху экрана. Нажми — развернётся компактный плеер')}
        ${IS_NATIVE && NativeIsland.available ? prefSwitch('islandOverlay', 'Островок поверх других приложений', 'Плавающая капсула вверху экрана в любой игре и приложении. Подстраивается под камеру и поворот; скрывается вместе с панелью статус-бара — вернуть можно встряхиванием телефона') : ''}
        ${IS_NATIVE && NativeIsland.available && NativeIsland.permission === false ? `<button class="btn btn-primary btn-block" data-action="island-permission" style="margin-bottom:8px">Разрешить показ поверх других окон</button>` : ''}
        ${prefSwitch('floatMini', 'Плавающий мини-плеер', 'Карточка трека над панелью вкладок')}
        <button class="btn btn-primary btn-block modal-close" data-action="close-modal">Готово</button>`);
      return;
    }
    if (kind === 'app') {
      openModal(`<h3 class="modal-title">Приложение</h3>
        ${prefSwitch('waveAnim', 'Анимация волны', 'Волна и искры на экране «Моя волна»')}
        ${prefSwitch('haptic', 'Вибрация', 'Короткий отклик при касаниях')}
        ${statRow('Язык', 'Русский')}
        <button class="btn btn-primary btn-block modal-close" data-action="close-modal">Готово</button>`);
      return;
    }
    if (kind === 'taste') {
      const map = new Map();
      allLibraryTracks().forEach((t) => {
        const a = t.artist || 'Неизвестный исполнитель';
        map.set(a, (map.get(a) || 0) + (isLiked(t.id) ? 2 : 1));
      });
      const top = Array.from(map.entries()).sort((a, b) => b[1] - a[1]).slice(0, 8);
      openModal(`<h3 class="modal-title">Музыкальный вкус</h3>
        <p class="modal-lead">Считается по любимым трекам, плейлистам и истории. Лайки весят больше.</p>
        ${top.length ? `<div class="list-group" style="margin-top:0">${top.map(([name, n], i) => `<div class="list-row" style="text-decoration:none"><span class="list-ico" style="width:22px;color:var(--muted)">${i + 1}</span><span class="list-label">${esc(name)}</span><span class="list-val">${n} балл${n % 10 === 1 && n % 100 !== 11 ? '' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'а' : 'ов'}</span></div>`).join('')}</div>` : '<div class="empty">Пока пусто — лайкай треки, и здесь появится статистика вкуса.</div>'}
        <button class="btn btn-ghost btn-block modal-close" data-action="close-modal">Закрыть</button>`);
      return;
    }
    if (kind === 'stats') {
      const all = allLibraryTracks();
      openModal(`<h3 class="modal-title">Статистика</h3>
        <div class="pf-stats" style="margin:12px 0">
          <div class="pf-stat"><b>${state.library.liked.length}</b><span>любимых</span></div>
          <div class="pf-stat"><b>${all.length}</b><span>треков в библиотеке</span></div>
        </div>
        <div class="pf-stats">
          <div class="pf-stat"><b>${state.library.playlists.length}</b><span>плейлистов</span></div>
          <div class="pf-stat"><b>${state.library.recent.length}</b><span>в истории</span></div>
        </div>
        <div class="list-group">${statRow('Подписка', plus ? (u && u.plan === 'pro' ? 'VexBeat Pro — навсегда' : 'VexBeat Plus — активна') : 'Бесплатный план')}${statRow('Синхронизация', state.token ? 'Включена · Android, iPhone, ПК' : 'Войди в аккаунт, чтобы включить')}</div>
        <button class="btn btn-ghost btn-block modal-close" data-action="close-modal">Закрыть</button>`);
      return;
    }
    if (kind === 'server') {
      openModal(`<h3 class="modal-title">Сервер VexBeat</h3>
        <p class="modal-lead">Сейчас: ${esc(serverBase() || 'не задан')}. Можно указать IP компьютера с запущенным VexBeat или домен сервера. Порт по умолчанию — 5197.</p>
        <div class="field"><label for="srvAddr">Адрес сервера</label><input id="srvAddr" type="text" inputmode="url" autocomplete="off" placeholder="192.168.0.185" value="${esc(serverBase())}" /></div>
        <button class="btn btn-primary btn-block" type="button" data-action="save-server">Сохранить и переподключиться</button>
        <button class="btn btn-ghost btn-block modal-close" type="button" data-action="close-modal">Закрыть</button>`);
      return;
    }
    if (kind === 'notifications') {
      openModal(`<h3 class="modal-title">Уведомления</h3>
        <div class="list-group" style="margin-top:0">
          ${statRow('Облако', state.info && state.info.hasCloud ? 'Подключено — библиотека синхронизируется' : 'Недоступно — данные хранятся на устройстве')}
          ${statRow('Аккаунт', u ? (u.name || u.email || 'Вход выполнен') : 'Гость — войди, чтобы синхронизировать')}
          ${statRow('Подписка', plus ? 'VexBeat Plus активна' : 'Бесплатный план')}
        </div>
        <button class="btn btn-ghost btn-block modal-close" data-action="close-modal">Закрыть</button>`);
    }
  }
  function waveCardHtml() {
    return `<div class="wave-card">
        <div class="wave-label">Настроение</div>
        <div class="chips">${MOODS.map(([id, label]) => `<button class="chip ${state.waveMood === id ? 'active' : ''}" data-action="wave-mood" data-mood="${id}">${label}</button>`).join('')}</div>
        <div class="wave-row"><label for="wEnergy">Энергия</label><input id="wEnergy" data-wave-param="energy" type="range" min="0" max="100" step="1" value="${state.waveEnergy}" /><b id="wEnergyVal">${state.waveEnergy}</b></div>
        <div class="wave-row"><label for="wNovelty">Новизна</label><input id="wNovelty" data-wave-param="novelty" type="range" min="0" max="100" step="1" value="${state.waveNovelty}" /><b id="wNoveltyVal">${state.waveNovelty}</b></div>
        <div class="wave-row"><label for="wLang">Язык</label><select id="wLang" data-wave-param="lang">
          <option value="any" ${state.waveLang === 'any' ? 'selected' : ''}>Любой</option>
          <option value="ru" ${state.waveLang === 'ru' ? 'selected' : ''}>Русский</option>
          <option value="en" ${state.waveLang === 'en' ? 'selected' : ''}>English</option>
          <option value="instr" ${state.waveLang === 'instr' ? 'selected' : ''}>Без слов</option>
        </select></div>
        <button class="btn btn-primary btn-block" data-action="wave-start" ${state.waveLoading ? 'disabled' : ''}>${state.waveLoading ? '<span class="spinner"></span> Собираю…' : ICON.play + ' Запустить волну'}</button>
      </div>`;
  }
  function openWaveSettingsModal() {
    openModal(`<h3 class="modal-title">Настроить микс</h3><p class="modal-lead">Выбери настроение и параметры — волна соберётся автоматически.</p>${waveCardHtml()}<button class="btn btn-ghost btn-block modal-close" data-action="close-modal">Закрыть</button>`);
  }
  function openQueueModal() {
    const q = state.queue.length ? state.queue : state.current ? [state.current] : [];
    openModal(`<h3 class="modal-title">Очередь · ${q.length}</h3>
      <div class="track-list">${q.length ? q.map((t, i) => trackRowHtml(t, 'queue', i)).join('') : '<div class="empty">Очередь пуста</div>'}</div>
      <button class="btn btn-ghost btn-block modal-close" data-action="close-modal">Закрыть</button>`);
  }

  /* ---------------- Plus modal ---------------- */
  function renderPlusModal() {
    const u = state.user || null;
    const active = isPlusUser();
    const untilLabel = u && u.plusUntil ? new Date(u.plusUntil).toLocaleDateString('ru-RU') : '';
    const starsFor = (rub) => Math.max(1, Math.round(rub / TG_STARS_RUB));
    const plans = [
      { id: 'plus', name: 'Месяц', months: 1, rub: 25, per: 'в месяц', note: 'Гибко: без обязательств' },
      { id: 'plus', name: 'Год', months: 12, rub: 199, per: 'в год', note: '≈ 17 ₽ в месяц · выгода 101 ₽', best: true },
      { id: 'pro', name: 'Навсегда', months: 120, rub: 449, per: 'навсегда', note: 'Один платёж · Pro навсегда' },
    ].map((p) => ({ ...p, stars: starsFor(p.rub) }));
    const star = ICON.star;
    openModal(`
      <div class="plus-sheet">
        <span class="plus-pill">${ICON.crown} VexBeat Plus</span>
        <h3 class="modal-title">Слушай без границ</h3>
        <p class="muted plus-lead">${active ? `Подписка активна${untilLabel ? ' до ' + esc(untilLabel) : ''}. Продление и смена плана — через @${TG_SELLER} в Telegram.` : `Оплата звёздами Telegram. Выбери тариф и нажми «Купить» — откроется чат с @${TG_SELLER}: отправь заявку и звёзды.`}</p>
        <div class="plan-list">
          ${plans.map((pl, i) => `<button type="button" class="plan-opt${i === 0 && !active ? ' selected' : ''}" data-plan="${pl.id}" data-months="${pl.months}">
            <span class="plan-opt-top"><b>${esc(pl.name)}</b>${pl.best ? '<i>выгода</i>' : ''}</span>
            <span class="plan-opt-price"><b>${pl.stars} ${star}</b><em>${pl.rub} ₽ ${esc(pl.per)}</em></span>
            <span class="plan-opt-note">${esc(pl.note)}</span>
          </button>`).join('')}
        </div>
        <div class="perk-block">
          <div class="perk-title">Визуалы Plus</div>
          <ul class="perk-list">
            <li>${ICON.check}<span><b>Золотой акцент</b> — прогресс-бар, активные вкладки и кнопки плеера.</span></li>
            <li>${ICON.check}<span><b>Сияние обложки</b> — пульсирующее свечение вокруг обложки в плеере.</span></li>
            <li>${ICON.check}<span><b>«Моя волна» Plus</b> — золотые искры и свечение в анимации волны.</span></li>
            <li>${ICON.check}<span><b>Значок и рамка Plus</b> — золотая рамка аватара и бейдж PLUS.</span></li>
          </ul>
        </div>
        <div class="perk-block">
          <div class="perk-title">Что ещё входит</div>
          <ul class="perk-list">
            <li>${ICON.check}<span><b>Полное снятие цензуры</b> — треки с ограничением SoundCloud заменяются полной версией без лимитов.</span></li>
            <li>${ICON.check}<span>Полные версии треков из открытых источников.</span></li>
            <li>${ICON.check}<span><b>Таймер сна</b> — выключит музыку через 15, 30, 45 или 60 минут.</span></li>
            <li>${ICON.check}<span><b>Расширенная «Моя волна»</b> — больше хитов и полные версии в подборе.</span></li>
          </ul>
        </div>
        <div class="plus-note">Курс Telegram Stars: 1★ ≈ 1,64 ₽. Подписка активируется после подтверждения оплаты.</div>
        <button type="button" class="btn btn-primary btn-block" id="plusBuyBtn">${star} <span id="plusBuyLabel"></span></button>
        <button type="button" class="btn btn-ghost btn-block modal-close" data-action="close-modal">Закрыть</button>
      </div>`);
    let selected = plans[0];
    const buyBtn = $('#plusBuyBtn');
    const labelEl = $('#plusBuyLabel');
    const paint = () => {
      if (!selected || !labelEl) return;
      labelEl.textContent = `${active ? 'Продлить' : 'Купить'} — ${selected.stars} звёзд · ${selected.rub} ₽`;
    };
    const selectCard = (card) => {
      document.querySelectorAll('.plan-opt').forEach((c) => c.classList.remove('selected'));
      card.classList.add('selected');
      selected = plans.find((p) => p.id === (card.dataset.plan || 'plus') && p.months === (Number(card.dataset.months) || 1)) || plans[0];
      paint();
    };
    document.querySelectorAll('.plan-opt').forEach((card) => card.addEventListener('click', () => selectCard(card)));
    const first = $('.plan-opt.selected') || $('.plan-opt');
    if (first) selectCard(first); else paint();
    if (buyBtn) buyBtn.addEventListener('click', () => {
      if (!selected) return;
      const account = u ? (u.email || u.name || 'аккаунт') : 'гость';
      const text = `Привет! Хочу VexBeat Plus — ${selected.name} (${selected.stars} звёзд / ${selected.rub} ₽). Аккаунт: ${account}`;
      window.open(`https://t.me/${TG_SELLER}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    });
  }

  /* ---------------- Shell ---------------- */
  function renderTabContent() {
    const main = $('#main');
    if (!main) return;
    const topbar = $('#topbar');
    const tab = state.tab;
    if (topbar) {
      topbar.hidden = tab === 'mmix' || tab === 'wave';
      if (!topbar.hidden) topbar.innerHTML = topbarInner(tab);
    }
    // In-place refresh on the search tab: keeps the input alive so the Android keyboard
    // doesn't reset its layout (digits -> letters) when results arrive.
    if (tab === 'search' && main.querySelector('#searchInput') && main.querySelector('#searchResults')) {
      const r = main.querySelector('#searchResults');
      if (r) r.innerHTML = searchResultsHtml();
      const c = main.querySelector('#searchClear');
      if (c) c.style.display = state.q ? '' : 'none';
      updateTabs();
      return;
    }
    const active = document.activeElement;
    const focusId = active && active.id ? active.id : '';
    const caret = active && active.selectionStart != null ? active.selectionStart : null;
    const fns = { library: renderLibrary, search: renderSearch, settings: renderSettings, profile: renderProfile, mmix: renderMmix, wave: renderMmix };
    main.innerHTML = (fns[tab] || renderLibrary)();
    if (focusId === 'searchInput') {
      const el = $('#searchInput');
      if (el) {
        el.focus();
        try { el.setSelectionRange(caret == null ? el.value.length : caret, caret == null ? el.value.length : caret); } catch {}
      }
    }
    if (tab !== 'search') {
      main.classList.remove('tab-enter');
      void main.offsetWidth;
      main.classList.add('tab-enter');
    }
    updateTabs();
    if (tab === 'mmix' || tab === 'wave') { initHeroCanvas(); initMmixSwipe(); }
  }
  function resetScroll() {
    try {
      const m = $('#main');
      if (m) m.scrollTop = 0;
      window.scrollTo(0, 0);
    } catch (e) {}
  }
  function render() {
    syncPlusClass();
    renderTabContent();
    renderMini();
    renderSheet();
    renderIsland();
  }
  function renderTabs() {
    const nav = $('#tabbar');
    if (!nav) return;
    nav.innerHTML = TABS.map(([id, label, icon]) => `<button class="tab-btn ${state.tab === id ? 'active' : ''}" data-action="tab" data-tab="${id}" aria-label="${label}">${icon}</button>`).join('');
  }
  function updateTabs() {
    const activeTab = state.tab === 'wave' ? 'wave' : state.tab;
    document.querySelectorAll('#tabbar .tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === activeTab));
  }
  function renderMini() {
    const mp = $('#miniplayer');
    if (!mp) return;
    const t = state.current;
    const showMini = Boolean(t) && state.prefs.floatMini !== false && state.tab !== 'wave';
    const mainEl = $('#main');
    if (mainEl) mainEl.classList.toggle('has-mini', showMini);
    if (!showMini) {
      mp.hidden = true;
      mp.innerHTML = '';
      renderIsland();
      return;
    }
    const liked = isLiked(t.id);
    mp.hidden = false;
    mp.innerHTML = `
      <div class="mp-bg"></div><div class="mp-shade"></div>
      <div class="mp-cover" data-action="open-sheet">${coverHtml(t)}</div>
      <div class="mp-copy" data-action="open-sheet"><b>${esc(t.title)}</b><span>${esc(t.artist)}</span></div>
      <button class="mp-btn mp-heart ${liked ? 'on' : ''}" data-action="like-current" aria-label="Мне нравится">${ICON.heart}</button>
      <button class="mp-btn mp-play" data-action="toggle-play" aria-label="Играть/Пауза">${state.loadingTrack ? '<span class="spinner"></span>' : state.playing ? ICON.pause : ICON.play}</button>`;
    setBgImage(mp.querySelector('.mp-bg'), t.cover);
    renderIsland();
  }
  function lyricsText() {
    const d = state.lyrics.data;
    if (!d) return '';
    if (d.synced) {
      return d.synced
        .split(/\r?\n/)
        .map((l) => l.replace(/^\[[^\]]*\]\s*/, '').trim())
        .filter((l) => l && !/^\[.*\]$/.test(l))
        .join('\n');
    }
    return d.plain || '';
  }
  /* ---------------- Таймер сна (Plus) ---------------- */
  function setSleepTimer(minutes) {
    minutes = Number(minutes) || 0;
    if (state.sleepTimer) { clearTimeout(state.sleepTimer); state.sleepTimer = 0; }
    if (minutes > 0) {
      state.sleepAt = Date.now() + minutes * 60000;
      state.sleepTimer = setTimeout(() => {
        state.sleepTimer = 0;
        state.sleepAt = 0;
        if (audio && !audio.paused) { audio.pause(); toast('Таймер сна: воспроизведение остановлено'); }
        renderSheet();
      }, minutes * 60000);
      toast('Таймер сна: ' + minutes + ' мин');
    } else {
      state.sleepAt = 0;
      toast('Таймер сна выключен');
    }
    renderSheet();
  }
  function sleepLeftLabel() {
    if (!state.sleepAt) return '';
    const left = Math.max(0, Math.round((state.sleepAt - Date.now()) / 60000));
    return left + ' мин';
  }
  /* ---------------- Share by link ---------------- */
  function b64urlEnc(str) {
    const bin = unescape(encodeURIComponent(str));
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64urlDec(s) {
    let b = String(s || '').replace(/-/g, '+').replace(/_/g, '/');
    while (b.length % 4) b += '=';
    return decodeURIComponent(escape(atob(b)));
  }
  function buildShareLink(track) {
    if (!track) return '';
    const t = {
      v: 1,
      id: String(track.id || ''),
      source: String(track.source || ''),
      sourceId: String(track.sourceId || ''),
      title: String(track.title || ''),
      artist: String(track.artist || ''),
      album: String(track.album || ''),
      cover: String(track.cover || ''),
      durationSec: Math.round(Number(track.durationSec) || 0),
      previewUrl: String(track.previewUrl || ''),
      streamUrl: String(track.streamUrl || ''),
      preview: Boolean(track.preview),
      uncensored: Boolean(track.uncensored),
    };
    const base = IS_NATIVE ? (serverBase() || DEFAULT_SERVER) : location.origin;
    return String(base).replace(/\/+$/, '') + '/?track=' + b64urlEnc(JSON.stringify(t));
  }
  async function copyShareLink() {
    const link = state.shareLink || '';
    if (!link) return;
    let ok = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(link); ok = true; }
    } catch {}
    if (!ok) {
      try {
        const inp = $('#shareLinkInput');
        if (inp) { inp.focus(); inp.select(); inp.setSelectionRange(0, 99999); ok = document.execCommand('copy'); }
      } catch {}
    }
    haptic(8);
    toast(ok ? 'Ссылка скопирована' : 'Не удалось скопировать — выдели ссылку вручную');
  }
  function openShareModal(track) {
    if (!track) return;
    if (track.source === 'local') { toast('Локальный файл нельзя отправить по ссылке'); return; }
    const link = buildShareLink(track);
    state.shareLink = link;
    const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
    openModal(`
      <h3 class="modal-title">Поделиться треком</h3>
      <p class="modal-lead">${esc(track.title)} — ${esc(track.artist)}</p>
      <div class="ql-share-wrap">
        <div class="ql-share-row"><input id="shareLinkInput" type="text" readonly value="${esc(link)}" /><button class="btn btn-primary" type="button" data-action="copy-share-link">Скопировать</button></div>
        <p class="modal-lead" style="margin:10px 0 0">Открой ссылку в браузере — VexBeat сразу включит этот трек.</p>
      </div>
      ${canShare ? '<button class="btn btn-primary btn-block" type="button" data-action="native-share-link" style="margin-top:10px">Отправить через…</button>' : ''}
      <button class="btn btn-ghost btn-block modal-close" data-action="close-modal">Закрыть</button>`);
  }
  async function openSharedTrack() {
    try {
      const sp = new URLSearchParams(location.search);
      let raw = sp.get('track');
      if (!raw && location.hash && location.hash.length > 1) {
        const hp = new URLSearchParams(location.hash.slice(1));
        raw = hp.get('track');
      }
      if (!raw) return false;
      const data = JSON.parse(b64urlDec(raw));
      if (!data || typeof data !== 'object' || !data.id || !data.title || !data.source) return false;
      const track = {
        id: String(data.id),
        source: String(data.source),
        sourceId: String(data.sourceId || ''),
        title: String(data.title || ''),
        artist: String(data.artist || ''),
        album: String(data.album || ''),
        cover: String(data.cover || ''),
        durationSec: Number(data.durationSec) || 0,
        previewUrl: String(data.previewUrl || ''),
        streamUrl: String(data.streamUrl || ''),
        preview: Boolean(data.preview),
        uncensored: Boolean(data.uncensored),
      };
      try { history.replaceState(null, '', location.pathname); } catch {}
      state.sheet = true;
      await playQueue([track], 0);
      render();
      renderSheet();
      toast('Трек по ссылке: ' + track.title);
      return true;
    } catch { return false; }
  }
  function parseLrc(synced) {
    const out = [];
    const raw = String(synced || '');
    if (!raw) return out;
    for (const row of raw.split(/\r?\n/)) {
      const tags = [...row.matchAll(/\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g)];
      if (!tags.length) continue;
      const text = row.replace(/\[[^\]]*\]/g, '').trim();
      if (!text) continue;
      for (const mm of tags) {
        const frac = mm[3] ? Number('0.' + mm[3]) : 0;
        out.push({ t: Number(mm[1]) * 60 + Number(mm[2]) + frac, text });
      }
    }
    out.sort((a, b) => a.t - b.t);
    return out;
  }
  function updateLyricsUi(cur, instant) {
    const ly = state.lyrics;
    if (!ly || !ly.open) return;
    const lines = ly.lines;
    if (!lines || !lines.length) return;
    let idx = -1;
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].t <= cur + 0.2) idx = i; else break;
    }
    if (idx === ly.active && !instant) return;
    ly.active = idx;
    const box = $('#lyricsBox');
    if (!box) return;
    const els = box.querySelectorAll('.lyr-line');
    els.forEach((el, i) => {
      el.classList.toggle('active', i === idx);
      el.classList.toggle('past', idx >= 0 && i < idx);
    });
    const el = els[idx];
    if (el) {
      const top = el.offsetTop - box.clientHeight * 0.4 + el.offsetHeight / 2;
      try { box.scrollTo({ top: Math.max(0, top), behavior: instant ? 'auto' : 'smooth' }); } catch { box.scrollTop = Math.max(0, top); }
    }
  }
  function renderLyricsSheet(sheet, t) {
    const ly = state.lyrics;
    sheet.classList.add('lyr-mode');
    sheet.hidden = false;
    let body = '';
    if (ly.loading) {
      body = '<div class="lyr-skel" aria-hidden="true"><i style="width:72%"></i><i style="width:54%"></i><i style="width:84%"></i><i style="width:46%"></i><i style="width:66%"></i></div>';
    } else if (ly.error) {
      const errText = String(ly.error || '');
      const notFound = !errText || /Текст не найден/i.test(errText);
      body = `<div class="lyr-empty"><div class="lyr-empty-ic">${ICON2.lyrics}</div><b>Текст не найден</b><span>${notFound ? 'Для этого трека пока нет текста — попробуй другую песню.' : esc(errText)}</span><button class="btn btn-ghost" data-action="lyrics-retry">Попробовать снова</button></div>`;
    } else if (ly.data && ly.data.instrumental) {
      body = `<div class="lyr-empty"><div class="lyr-empty-ic">${ICON2.lyrics}</div><b>Инструментал</b><span>В этом треке нет слов — только музыка.</span></div>`;
    } else if (ly.data && ly.lines && ly.lines.length) {
      body = `<div class="lyr-scroll lyr-synced" id="lyricsBox">${ly.lines.map((l, i) => `<button class="lyr-line" type="button" data-action="lyr-seek" data-t="${l.t}" data-i="${i}">${esc(l.text)}</button>`).join('')}</div>`;
    } else if (ly.data) {
      const plain = String(ly.data.plain || lyricsText() || '').trim();
      const lines = plain ? plain.split(/\r?\n/).map((s) => s.trim()).filter(Boolean) : [];
      body = lines.length
        ? `<div class="lyr-scroll lyr-plain" id="lyricsBox">${lines.map((line, i) => `<p class="lyr-pline" style="animation-delay:${Math.min(i * 26, 480)}ms">${esc(line)}</p>`).join('')}</div>`
        : `<div class="lyr-empty"><div class="lyr-empty-ic">${ICON2.lyrics}</div><b>Текста пока нет</b><span>Попробуй открыть другую песню.</span></div>`;
    } else {
      body = `<div class="lyr-empty"><div class="lyr-empty-ic">${ICON2.lyrics}</div><b>Текст не найден</b><span>Для этого трека нет текста.</span></div>`;
    }
    sheet.innerHTML = `
      <div class="sheet-bg"></div>
      <div class="lyr-head">
        <button class="circle-btn" data-action="toggle-lyrics" aria-label="Назад к плееру">${ICON.down}</button>
        <span class="sheet-pill lyr-pill">${ICON2.lyrics}<span>Текст песни</span></span>
        <button class="circle-btn" data-action="share-current" aria-label="Поделиться">${ICON2.share}</button>
      </div>
      <div class="lyr-meta">
        <h2>${esc(t.title)}</h2>
        <span>${esc(t.artist)}</span>
      </div>
      ${body}`;
    setBgImage(sheet.querySelector('.sheet-bg'), t.cover);
    if (ly.data && ly.lines && ly.lines.length) updateLyricsUi(audio.currentTime || 0, true);
  }
  function renderSheet() {
    const sheet = $('#sheet');
    if (!sheet) return;
    if (!state.sheet || !state.current) {
      sheet.classList.remove('lyr-mode');
      sheet.hidden = true;
      sheet.innerHTML = '';
      return;
    }
    const t = state.current;
    if (state.lyrics.open) { renderLyricsSheet(sheet, t); return; }
    sheet.classList.remove('lyr-mode');
    const liked = isLiked(t.id);
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : t.durationSec || 0;
    const cur = audio.currentTime || 0;
    const rest = Math.max(0, dur - cur);
    sheet.hidden = false;
    sheet.innerHTML = `
      <div class="sheet-bg"></div>
      <div class="sheet-head">
        <button class="circle-btn" data-action="close-sheet" aria-label="Свернуть">${ICON.down}</button>
        <button class="sheet-pill" data-action="open-queue">${ICON2.queue}<span>${state.queue.length > 1 ? 'Плейлист · ' + state.queue.length : 'Сейчас играет'}</span></button>
        <button class="circle-btn" data-action="open-queue" aria-label="Очередь">${ICON2.dots}</button>
      </div>
      <div class="sheet-body">
        <div class="sheet-cover">${coverHtml(t)}</div>
        <div class="sheet-meta">
          <h2 class="sheet-title">${esc(t.title)}</h2>
          <div class="sheet-artist">${esc(t.artist)}</div>
        </div>
        <div class="sheet-actions">
          <button class="sa-circle sa-lyrics" data-action="toggle-lyrics" aria-label="Текст песни">${ICON2.lyrics}</button>
          <div class="sa-capsule">
            <button class="sa-btn ${liked ? 'on' : ''}" data-action="like-current" aria-label="Мне нравится">${ICON.heart}</button>
            <button class="sa-btn" data-action="add-current" aria-label="В плейлист">${ICON.plus}</button>
            <button class="sa-btn" data-action="share-current" aria-label="Поделиться">${ICON2.share}</button>
            <button class="sa-btn" data-action="open-queue" aria-label="Очередь">${ICON2.queue}</button>
          </div>
          <button class="sa-circle" data-action="open-wave-settings" aria-label="Настроить микс">${ICON2.sliders}</button>
        </div>
        <div class="sheet-seek">
          <input id="seekRange" class="seek-range" type="range" min="0" max="${Math.max(1, Math.floor(dur))}" value="${Math.floor(cur)}" step="1" aria-label="Позиция" style="--pct:${seekPctOf(cur, dur).toFixed(2)}%" />
          <div class="seek-times"><span id="seekCur">${fmtDur(cur)}</span><span id="seekRest">-${fmtDur(rest)}</span></div>
        </div>
        <div class="sheet-controls">
          <button class="sc-circle ${state.repeat !== 'off' ? 'on' : ''}" data-action="cycle-repeat" aria-label="Повтор">${state.repeat === 'one' ? ICON2.repeatOne : ICON2.repeat}</button>
          <div class="sc-capsule">
            <button class="sc-btn" data-action="prev" aria-label="Предыдущий">${ICON.prev}</button>
            <button class="sc-btn main" data-action="toggle-play" aria-label="Играть/Пауза">${state.loadingTrack ? '<span class="spinner"></span>' : state.playing ? ICON.pause : ICON.play}</button>
            <button class="sc-btn" data-action="next" aria-label="Следующий">${ICON.next}</button>
          </div>
          <button class="sc-circle ${state.shuffle ? 'on' : ''}" data-action="toggle-shuffle" aria-label="Перемешать">${ICON2.shuffle}</button>
        </div>
        <div class="sheet-extra"><span class="sheet-source">${esc(sourceName(t.source))}${t.uncensored ? ' · без цензуры' : ''}</span><button class="sleep-btn ${state.sleepAt ? 'on' : ''}" data-action="sleep-timer" aria-label="Таймер сна">${state.sleepAt ? 'Таймер сна · ' + sleepLeftLabel() : 'Таймер сна'}</button></div>
      </div>`;
    setBgImage(sheet.querySelector('.sheet-bg'), t.cover);
  }
  function renderIsland() {
    const el = $('#island');
    if (!el) return;
    const t = state.current;
    const nativeOn = NativeIsland.available && NativeIsland.permission && t && state.prefs.island !== false && state.prefs.islandOverlay !== false;
    if (NativeMedia.available) NativeMedia.sync(true);
    if (nativeOn) {
      document.body.classList.remove('has-island');
      el.hidden = true;
      el.innerHTML = '';
      el.className = 'island';
      NativeIsland.sync();
      return;
    }
    const show = Boolean(t) && state.prefs.island !== false && !state.sheet;
    document.body.classList.toggle('has-island', show);
    if (!show) {
      el.hidden = true;
      el.innerHTML = '';
      el.className = 'island';
      state.islandOpen = false;
      return;
    }
    const open = Boolean(state.islandOpen);
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : t.durationSec || 0;
    const cur = audio.currentTime || 0;
    const pct = dur > 0 ? Math.max(0, Math.min(100, (cur / dur) * 100)) : 0;
    const liked = isLiked(t.id);
    el.hidden = false;
    el.className = 'island' + (state.playing ? ' playing' : '') + (open ? ' is-open' : '');
    el.innerHTML = `
      <button class="island-pill" data-action="island-toggle" aria-label="Плеер">
        <span class="island-art">${coverHtml(t)}</span>
        <span class="island-eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
      </button>
      <div class="island-card">
        <div class="ic-top" data-action="island-open-sheet" role="button" aria-label="Открыть плеер">
          <span class="ic-cover">${coverHtml(t)}</span>
          <span class="ic-copy"><b>${esc(t.title)}</b><span>${esc(t.artist)}</span></span>
          <span class="ic-brand">V</span>
        </div>
        <div class="ic-progress"><i class="ic-bar" id="icBar" style="width:${pct.toFixed(2)}%"></i></div>
        <div class="ic-times"><span id="icCur">${fmtDur(cur)}</span><span id="icDur">${fmtDur(dur)}</span></div>
        <div class="ic-controls">
          <button class="ic-btn" data-action="prev" aria-label="Предыдущий">${ICON.prev}</button>
          <button class="ic-btn big" data-action="toggle-play" aria-label="Играть/Пауза">${state.loadingTrack ? '<span class="spinner"></span>' : state.playing ? ICON.pause : ICON.play}</button>
          <button class="ic-btn" data-action="next" aria-label="Следующий">${ICON.next}</button>
          <button class="ic-btn wave-btn ${liked ? 'on' : ''}" data-action="like-current" aria-label="Мне нравится">${ICON.heart}</button>
        </div>
      </div>`;
  }
  async function loadShelfCovers(force) {
    const covers = state.shelfCovers || (state.shelfCovers = {});
    const todo = SHELVES.filter((s) => force || !covers[s.id]);
    if (!todo.length) return;
    state.shelfBusy = true;
    if (state.tab === 'search') renderTabContent();
    for (const s of todo) {
      try {
        const r = await apiGet('/m/api/search?q=' + encodeURIComponent(s.query));
        const pool = r && Array.isArray(r.tracks) ? r.tracks.filter((x) => x && x.cover) : [];
        const pick = pool.length ? (force ? pool[Math.floor(Math.random() * pool.length)] : pool[0]) : null;
        if (pick) covers[s.id] = pick.cover;
      } catch {}
    }
    state.shelfCovers = covers;
    LS.set('vb_m_shelves', covers);
    state.shelfBusy = false;
    if (state.tab === 'search') renderTabContent();
  }
  function applyPrefs() {
    const p = state.prefs || {};
    try { document.body.classList.toggle('no-island', p.island === false); } catch {}
    renderTabs();
    render();
    if (IS_NATIVE && NativeIsland.available) {
      try { NativeIsland.sync(true); } catch (e) {}
    }
  }

  /* ---------------- Hero canvas (медленная анимация «Моей волны») ---------------- */
  let heroRaf = 0;
  let heroResize = null;
  function initMmixSwipe() {
    const wrap = document.querySelector('.mmix');
    if (!wrap) return;
    const body = wrap.querySelector('.mmix-body');
    let sx = 0, sy = 0, tracking = false, moved = false, lastSwipe = 0;
    wrap.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target.closest('button, a, input, select, .mmix-top')) return;
      tracking = true; moved = false;
      sx = e.clientX; sy = e.clientY;
      if (body) body.style.transition = 'none';
    });
    wrap.addEventListener('pointermove', (e) => {
      if (!tracking) return;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (!moved && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) moved = true;
      if (moved && body) {
        const k = Math.max(-140, Math.min(140, dx * 0.55));
        body.style.transform = 'translateX(' + k + 'px) rotate(' + (k * 0.03) + 'deg)';
        body.style.opacity = String(Math.max(0.55, 1 - Math.abs(dx) / 500));
      }
    });
    const finish = (e) => {
      if (!tracking) return;
      tracking = false;
      const dx = e.clientX - sx;
      if (body) {
        body.style.transition = 'transform .22s ease, opacity .22s ease';
        body.style.transform = '';
        body.style.opacity = '';
      }
      if (moved && Math.abs(dx) > 56 && state.current) {
        lastSwipe = Date.now();
        haptic(10);
        if (dx < 0) nextTrack(); else prevTrack();
      }
      moved = false;
    };
    wrap.addEventListener('pointerup', finish);
    wrap.addEventListener('pointercancel', () => {
      if (!tracking) return;
      tracking = false; moved = false;
      if (body) { body.style.transition = ''; body.style.transform = ''; body.style.opacity = ''; }
    });
    wrap.addEventListener('click', (e) => {
      if (Date.now() - lastSwipe < 350) { e.stopPropagation(); e.preventDefault(); }
    }, true);
  }
  function initHeroCanvas() {
    const canvas = $('#waveCanvas');
    if (!canvas) return;
    cancelAnimationFrame(heroRaf);
    const ctx = canvas.getContext('2d');
    const wrap = canvas.parentElement;
    if (!ctx || !wrap) return;
    let W = 0, H = 0, dpr = 1;
    const stars = [];
    const pointer = { x: -9999, y: -9999, active: false };
    const ripples = [];
    const RIPPLE_LIFE = 2.2;
    const onMove = (e) => {
      const r = wrap.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.active = true;
    };
    const onLeave = () => { pointer.active = false; pointer.x = -9999; pointer.y = -9999; };
    const onDown = (e) => {
      const r = wrap.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
      ripples.push({ x, y, t: performance.now() });
      if (ripples.length > 6) ripples.shift();
    };
    const onUp = (e) => { if (e.pointerType && e.pointerType !== 'mouse') onLeave(); };
    const detach = () => {
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerleave', onLeave);
      wrap.removeEventListener('pointercancel', onLeave);
      wrap.removeEventListener('pointerdown', onDown);
      wrap.removeEventListener('pointerup', onUp);
    };
    wrap.addEventListener('pointermove', onMove);
    wrap.addEventListener('pointerleave', onLeave);
    wrap.addEventListener('pointercancel', onLeave);
    wrap.addEventListener('pointerdown', onDown);
    wrap.addEventListener('pointerup', onUp);
    const resize = () => {
      const r = wrap.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = Math.max(280, Math.round(r.width));
      H = Math.max(200, Math.round(r.height));
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars.length = 0;
      const n = Math.round((W * H) / 7000);
      for (let i = 0; i < n; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, r: 0.4 + Math.random() * 0.9, ph: Math.random() * Math.PI * 2, sp: 0.4 + Math.random() * 1.1 });
    };
    heroResize = resize;
    resize();
    const draw = (now) => {
      if (!canvas.isConnected) { detach(); return; }
      const t = now * 0.001;
      ctx.clearRect(0, 0, W, H);
      const playing = Boolean(state.playing) && state.prefs.waveAnim !== false;
      const speed = playing ? 0.78 : 0.58;
      const amp = (playing ? 1.12 : 0.96) * (0.92 + 0.08 * Math.sin(t * 0.32 * speed));
      for (const s of stars) {
        let sx = s.x, sy = s.y;
        let bright = 0.3 + 0.25 * Math.sin(t * s.sp * 0.6 + s.ph);
        if (pointer.active) {
          const dx = sx - pointer.x, dy = sy - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < 110) {
            const f = 1 - d / 110;
            sx += (dx / (d || 1)) * f * 11;
            sy += (dy / (d || 1)) * f * 11;
            bright = Math.min(1, bright + f * 0.65);
          }
        }
        ctx.beginPath();
        ctx.fillStyle = 'rgba(255,255,255,' + Math.max(0, Math.min(1, bright)).toFixed(3) + ')';
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      const goldPlus = isPlusUser();
      const bandRgb = goldPlus ? '255,209,92,' : '255,255,255,';
      const step = 13;
      const cols = Math.ceil(W / step) + 1;
      const rows = Math.ceil(H / step) + 1;
      const band = Math.min(H * 0.16, 34);
      const topCenter = H * 0.27, botCenter = H * 0.73;
      for (let c = 0; c < cols; c++) {
        const x = c * step;
        const px = x / W;
        const y1 = topCenter + Math.sin(px * 5.4 + t * 0.52 * speed) * H * 0.075 * amp + Math.sin(px * 10.6 - t * 0.31 * speed) * H * 0.02 + Math.sin(px * 2.6 + t * 0.24 * speed) * H * 0.042;
        const y2 = botCenter + Math.sin(px * 4.7 - t * 0.44 * speed + 1.1) * H * 0.08 * amp + Math.sin(px * 9.3 + t * 0.28 * speed) * H * 0.022 + Math.cos(px * 3.0 + t * 0.21 * speed) * H * 0.036;
        for (let r = 0; r < rows; r++) {
          const y = r * step;
          const d = Math.min(Math.abs(y - y1), Math.abs(y - y2));
          if (d > band) continue;
          const k = 1 - d / band;
          let alpha = Math.pow(k, 1.7) * (goldPlus ? 0.9 : 0.8);
          let rad = 0.5 + k * (goldPlus ? 1.85 : 1.6);
          let dx = x, dy = y;
          if (pointer.active) {
            const qx = x - pointer.x, qy = y - pointer.y;
            const qd = Math.hypot(qx, qy);
            const R = 130;
            if (qd < R) {
              const f = 1 - qd / R;
              dx += (qx / (qd || 1)) * f * 26;
              dy += (qy / (qd || 1)) * f * 26;
              alpha = Math.min(1, alpha + f * 0.7);
              rad = Math.min(3, rad + f * 1.1);
            }
          }
          for (const rp of ripples) {
            const age = (now - rp.t) / 1000;
            if (age > RIPPLE_LIFE) continue;
            const rr = age * (W * 0.42);
            const rd = Math.hypot(x - rp.x, y - rp.y);
            if (Math.abs(rd - rr) < 48) {
              const f = (1 - Math.abs(rd - rr) / 48) * (1 - age / RIPPLE_LIFE);
              const ux = (x - rp.x) / (rd || 1), uy = (y - rp.y) / (rd || 1);
              dx += ux * f * 28;
              dy += uy * f * 28;
              alpha = Math.min(1, alpha + f * 0.85);
              rad = Math.min(3, rad + f * 0.95);
            }
          }
          ctx.beginPath();
          ctx.fillStyle = 'rgba(' + bandRgb + Math.max(0, Math.min(1, alpha)).toFixed(3) + ')';
          ctx.arc(dx, dy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      while (ripples.length && (now - ripples[0].t) / 1000 > RIPPLE_LIFE) ripples.shift();
      heroRaf = requestAnimationFrame(draw);
    };
    heroRaf = requestAnimationFrame(draw);
  }
  window.addEventListener('resize', () => {
    if (heroResize && $('#waveCanvas')) heroResize();
  });

  /* ---------------- Actions ---------------- */
  async function loadHome() {
    state.homeLoading = true;
    try {
      state.home = await apiGet('/m/api/home');
      state.homeError = '';
    } catch (e) {
      state.homeError = String((e && e.message) || e);
    }
    state.homeLoading = false;
    if (state.tab === 'home') renderTabContent();
  }
  async function doSearch(q, addHistory) {
    q = String(q || '').trim();
    state.q = q;
    {
      const inp = $('#searchInput');
      if (inp && document.activeElement !== inp && inp.value !== q) inp.value = q;
    }
    if (!q) {
      state.search = null;
      state.searchLoading = false;
      renderTabContent();
      return;
    }
    state.searchLoading = true;
    state.searchError = '';
    renderTabContent();
    try {
      const res = await apiGet('/m/api/search?q=' + encodeURIComponent(q) + (state.token ? '&token=' + encodeURIComponent(state.token) : ''));
      state.search = res;
      if (addHistory) {
        state.library.searchHistory = [q, ...state.library.searchHistory.filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 12);
        saveLib();
      }
    } catch (e) {
      state.searchError = String((e && e.message) || e);
    }
    state.searchLoading = false;
    if (state.tab === 'search') renderTabContent();
  }
  const WAVE_TASTE_RE = [
    ['bass', /\bbass\b|bass.?boost|bassline|(?<![а-яё])бас(?:с|ов|овы[йе]|а|ы)?(?![а-яё])/i],
    ['remix', /\bremix\b|ремикс|mashup|mash-?up/i],
    ['slowed', /\bslowed\b|sped up|speed up|замедл|ускорен|nightcore/i],
    ['instrumental', /instrumental|инструментал|без слов|караоке|karaoke/i],
    ['hardstyle', /hardstyle|хардстайл|rawstyle/i],
    ['hardcore', /hardcore|хардкор/i],
    ['phonk', /phonk|фонк/i],
    ['rap', /моргенштерн|morgenshtern|\brap\b|рэп|хип-хоп|хип хоп|hip-hop|hip hop|\btrap\b|трап|\bдрилл\b|\bdrill\b/i],
    ['techno', /techno|техно/i],
    ['trance', /\btrance\b|(?<![а-яё])транс(?![а-яё])/i],
    ['house', /deep house|tech house|\bhouse\b|хаус/i],
    ['dubstep', /dubstep|дабстеп|brostep/i],
    ['dnb', /drum.?n.?bass|drum and bass|\bdnb\b|liquid dnb/i],
    ['electronic', /electronic|электронн|\belectro\b|synthwave|\bedm\b|dance music/i],
    ['rock', /\brock\b|(?<![а-яё])рок(?![а-яё])|\bmetal\b|металл?/i],
    ['jazz', /\bjazz\b|джаз/i],
    ['lofi', /lofi|lo-fi|лоу-?фай/i],
    ['classical', /classical|классик/i],
    ['chill', /\bchill\b|релакс|relax/i],
  ];
  function waveTaste() {
    const artists = new Map();
    const tags = new Map();
    const normName = (s) => String(s || '').replace(/\s+/g, ' ').trim().toLowerCase();
    const addArtist = (name, w) => {
      const k = String(name || '').replace(/\s+/g, ' ').trim();
      if (!k || k.length < 2 || k.length > 48) return;
      if (/^(soundcloud|various|unknown|неизвестен|сборник|микс|mix|music|музыка|хиты|hits)$/i.test(k)) return;
      const key = k.toLowerCase();
      const cur = artists.get(key) || { name: k, w: 0 };
      cur.w += w;
      artists.set(key, cur);
    };
    const addTrack = (t, w) => {
      if (!t) return;
      addArtist(t.artist, w);
      const title = String(t.title || '');
      const di = title.indexOf(' - ');
      if (di > 0 && di <= 32) addArtist(title.slice(0, di), w * 0.9);
      const hay = (title + ' ' + (t.artist || '') + ' ' + (t.album || '')).toLowerCase();
      for (const [tag, re] of WAVE_TASTE_RE) if (re.test(hay)) tags.set(tag, (tags.get(tag) || 0) + w);
    };
    const recent = state.library.recent || [];
    const liked = state.library.liked || [];
    recent.slice(0, 40).forEach((t, i) => addTrack(t, i < 5 ? 5 : i < 15 ? 3 : 2));
    liked.slice(0, 40).forEach((t) => addTrack(t, 3));

    // Disliked tracks/artists: excluded from seeds and sent to the server as a ban list.
    const banSet = new Set();
    const likedDislike = state.disliked || {};
    const dislikedArts = likedDislike.artists || {};
    for (const k of Object.keys(dislikedArts)) if (dislikedArts[k]) banSet.add(normName(k));
    const bannedIds = Object.assign({}, state.banned || {}, likedDislike.ids || {});
    for (const id of Object.keys(bannedIds)) {
      if (!bannedIds[id]) continue;
      const t = findTrackById(id);
      if (t && t.artist) banSet.add(normName(t.artist));
    }
    banSet.delete('');

    const artistList = [...artists.values()].filter((a) => !banSet.has(normName(a.name))).sort((a, b) => b.w - a.w);
    const topArtists = artistList.slice(0, 4).map((x) => x.name);
    const topTags = [...tags.entries()].sort((a, b) => b[1] - a[1]).filter((x) => x[1] >= 2).slice(0, 3).map((x) => x[0]);
    return { artists: topArtists, tags: topTags, ban: [...banSet].slice(0, 8) };
  }
  function waveQuery() {
    const list = WAVE_TAGS[state.waveMood] || WAVE_TAGS.auto;
    let q = list[Math.floor(Math.random() * list.length)];
    if (isPlusUser()) q += ' хиты';
    if (state.waveLang === 'ru') q += ' русская';
    else if (state.waveLang === 'en') q += ' english';
    else if (state.waveLang === 'instr') q += ' instrumental';
    return q;
  }
  function waveRequestQuery() {
    const sp = new URLSearchParams();
    const explicitMood = state.waveMood && state.waveMood !== 'auto';
    if (explicitMood) {
      sp.set('query', waveQuery());
    } else {
      const taste = waveTaste();
      if (taste.artists.length) sp.set('artists', taste.artists.join('|'));
      if (taste.tags.length) sp.set('tags', taste.tags.join('|'));
      if (taste.ban.length) sp.set('ban', taste.ban.join('|'));
      if (taste.artists.length || taste.tags.length) {
        const heard = (state.library.recent || [])
          .slice(0, 40)
          .map((t) => String((t && t.id) || '').slice(0, 48))
          .filter(Boolean);
        if (heard.length) sp.set('heard', heard.join('|'));
      } else {
        sp.set('query', waveQuery());
      }
    }
    if (state.token) sp.set('token', state.token);
    return sp.toString();
  }
  async function startWave(fromHome) {
    if (state.waveLoading) return;
    state.waveLoading = true;
    if (state.tab !== 'wave') { state.tab = 'wave'; state.filterOpen = false; state.islandOpen = false; resetScroll(); }
    render();
    try {
      const res = await apiGet('/m/api/wave?' + waveRequestQuery());
      const dislikedIds = (state.disliked && state.disliked.ids) || {};
      const banned = state.banned || {};
      const tracks = Array.isArray(res && res.tracks) ? res.tracks.filter((t) => t && t.id && !banned[t.id] && !dislikedIds[t.id]) : [];
      const waveRes = Object.assign({}, res, { tracks });
      state.wave = waveRes;
      state.waveLoading = false;
      if (state.tab === 'wave') renderTabContent();
      if (waveRes.tracks.length) {
        await playQueue(waveRes.tracks, 0);
        render();
        toast('Волна запущена');
      } else {
        toast('Не удалось собрать волну');
      }
    } catch {
      state.waveLoading = false;
      toast('Не удалось собрать волну');
      if (state.tab === 'wave') renderTabContent();
    }
  }
  function syncLikeButtons(id) {
    const liked = isLiked(id);
    document.querySelectorAll('[data-action="like"][data-id]').forEach((b) => {
      if (b.dataset && b.dataset.id === id) b.classList.toggle('on', liked);
    });
  }
  function toggleLike(id) {
    const t = findTrackById(id);
    if (!t) return;
    const idx = state.library.liked.findIndex((x) => x.id === id);
    if (idx >= 0) state.library.liked.splice(idx, 1);
    else state.library.liked.unshift(t);
    saveLib();
    renderTabContent();
    renderMini();
    renderSheet();
    renderIsland();
    syncLikeButtons(id);
    toast(idx >= 0 ? 'Убрано из любимых' : 'Добавлено в любимые');
  }
  function openModal(html) {
    const m = $('#modal');
    if (!m) return;
    m.innerHTML = `<div class="modal-card">${html}</div>`;
    m.hidden = false;
  }
  function closeModal() {
    const m = $('#modal');
    if (m) { m.hidden = true; m.innerHTML = ''; }
  }
  function openAddToPlaylist(track) {
    state.pendingTrack = track;
    const rows = state.library.playlists
      .map((p) => `<button class="pl-card" data-action="pick-playlist" data-id="${esc(p.id)}" style="margin-bottom:8px"><span class="pl-art">${esc(String(p.name || 'П').charAt(0).toUpperCase())}</span><span class="pl-copy"><b>${esc(p.name)}</b><span>${p.tracks.length} трек(ов)</span></span></button>`)
      .join('');
    openModal(`<h3 class="modal-title">Добавить в плейлист</h3>${rows || '<div class="empty">Плейлистов пока нет</div>'}<button class="btn btn-ghost btn-block" data-action="new-playlist-for" style="margin-top:6px">${ICON.plus} Новый плейлист</button><button class="btn btn-primary btn-block modal-close" data-action="close-modal">Готово</button>`);
  }
  function createPlaylist(name) {
    name = String(name || '').trim();
    if (!name) return null;
    const p = { id: 'pl-' + Date.now().toString(36), name: name.slice(0, 60), tracks: [], createdAt: Date.now() };
    state.library.playlists.unshift(p);
    saveLib();
    return p;
  }
  function openImportModal() {
    state.importBusy = false;
    openModal(`<h3 class="modal-title">Импорт по ссылке</h3>
      <p class="imp-lead">Вставь ссылку на свой плейлист или «Мне нравится» с другой платформы — VexBeat найдёт эти треки и создаст из них плейлист.</p>
      <input id="impUrl" class="imp-input" type="url" inputmode="url" placeholder="https://..." autocomplete="off" autocapitalize="off" spellcheck="false" />
      <div class="imp-platforms"><span class="imp-chip">SoundCloud</span><span class="imp-chip">Deezer</span><span class="imp-chip">Apple Music</span><span class="imp-chip">Spotify</span><span class="imp-chip">Яндекс Музыка</span></div>
      <div id="impStatus" class="imp-status"></div>
      <button class="btn btn-primary btn-block" data-action="import-run" style="margin-top:10px">Импортировать</button>
      <button class="btn btn-ghost btn-block modal-close" data-action="close-modal">Закрыть</button>`);
  }
  function setImportStatus(text, isErr) {
    const el = $('#impStatus');
    if (!el) return;
    el.textContent = text || '';
    el.classList.toggle('err', Boolean(isErr));
  }
  async function importFromLink() {
    if (state.importBusy) return;
    const inp = $('#impUrl');
    const url = inp ? String(inp.value || '').trim() : '';
    if (!url) { setImportStatus('Вставь ссылку на плейлист', true); return; }
    state.importBusy = true;
    const btn = document.querySelector('[data-action="import-run"]');
    if (btn) btn.disabled = true;
    setImportStatus('Загружаю плейлист…', false);
    const collected = [];
    const seen = new Set();
    let meta = null;
    let offset = 0;
    let total = 0;
    try {
      for (let step = 0; step < 30; step++) {
        const res = await apiPost('/m/api/import/playlist', { url, offset, limit: 25 });
        if (!res || !res.ok) throw new Error((res && res.error) || 'Не удалось импортировать плейлист');
        if (!meta) { meta = res; total = res.total || 0; }
        for (const t of res.tracks || []) {
          if (t && t.id && !seen.has(t.id)) { seen.add(t.id); collected.push(t); }
        }
        offset = res.next || (offset + 25);
        setImportStatus(`Ищу треки: ${Math.min(offset, total)} из ${total} · найдено ${collected.length}`, false);
        if (offset >= total) break;
      }
      if (!collected.length) throw new Error('Не нашлось ни одного совпадения');
      const name = (meta && meta.title) ? String(meta.title).slice(0, 60) : 'Импорт по ссылке';
      const p = createPlaylist(name);
      if (!p) throw new Error('Не удалось создать плейлист');
      p.tracks = collected;
      saveLib();
      closeModal();
      state.tab = 'library';
      state.playlistId = p.id;
      state.mediaSub = '';
      state.filterOpen = false;
      render();
      resetScroll();
      toast(`Импортировано ${collected.length} из ${total || collected.length}`);
    } catch (e) {
      setImportStatus(String((e && e.message) || e || 'Не удалось импортировать плейлист'), true);
    }
    state.importBusy = false;
    if (btn) btn.disabled = false;
  }
  async function loadLyrics() {
    const t = state.current;
    if (!t) return;
    const key = t.id || t.title;
    if (state.lyrics.data && state.lyrics.key === key) return;
    state.lyrics.loading = true;
    state.lyrics.error = '';
    state.lyrics.key = key;
    renderSheet();
    try {
      const qs = new URLSearchParams({ title: t.title || '', artist: t.artist || '', duration: String(t.durationSec || 0) });
      const r = await apiGet('/m/api/lyrics?' + qs.toString());
      state.lyrics.loading = false;
      if (r && (r.ok || r.instrumental)) {
        state.lyrics.data = r;
        state.lyrics.lines = parseLrc(r.synced);
        state.lyrics.active = -1;
      } else {
        state.lyrics.error = (r && r.error) || 'Текст не найден';
      }
    } catch {
      state.lyrics.loading = false;
      state.lyrics.error = 'Не удалось загрузить текст';
    }
    renderSheet();
  }

  /* ---------------- Cloud auth ---------------- */
  async function doAuthSubmit(form) {
    const isLogin = state.profileMode !== 'register';
    const name = isLogin ? '' : (($('#pfName') && $('#pfName').value) || '').trim();
    const email = (($('#pfEmail') && $('#pfEmail').value) || '').trim().toLowerCase();
    const password = ($('#pfPass') && $('#pfPass').value) || '';
    state.profileError = '';
    if (!email || !password) { state.profileError = 'Введите email и пароль.'; render(); return; }
    if (!isLogin && password.length < 6) { state.profileError = 'Пароль должен быть не короче 6 символов.'; render(); return; }
    state.profileBusy = true;
    render();
    try {
      const res = await apiPost(isLogin ? '/m/api/auth/login' : '/m/api/auth/register', isLogin ? { email, password } : { name, email, password });
      state.profileBusy = false;
      if (res && res.ok && res.user && res.token) {
        state.token = res.token;
        state.user = res.user;
        LS.set('vb_m_token', res.token);
        LS.set('vb_m_user', res.user);
        await pullCloudLibrary();
        toast(isLogin ? 'С возвращением!' : 'Аккаунт создан');
      } else {
        state.profileError = (res && res.error) || 'Не удалось выполнить действие';
      }
    } catch (e) {
      state.profileBusy = false;
      state.profileError = 'Сервер недоступен. Проверь, что VexBeat запущен на компьютере.';
    }
    render();
  }
  function logoutCloud() {
    state.token = '';
    state.user = null;
    LS.del('vb_m_token');
    LS.del('vb_m_user');
    render();
    toast('Вы вышли из аккаунта');
  }
  async function restoreSession() {
    if (!state.token) return;
    try {
      const r = await apiGet('/m/api/me?token=' + encodeURIComponent(state.token));
      if (r && r.ok && r.user) {
        state.user = r.user;
        LS.set('vb_m_user', r.user);
        if (r.token) { state.token = r.token; LS.set('vb_m_token', r.token); }
        await pullCloudLibrary();
        render();
        restoreSession.last = Date.now();
      } else if (r && !r.ok && /не найдена|заблокирован|не найден/i.test(r.error || '')) {
        state.token = '';
        state.user = null;
        LS.del('vb_m_token');
        LS.del('vb_m_user');
        render();
      }
    } catch {}
  }
  restoreSession.last = 0;

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && state.token && Date.now() - (restoreSession.last || 0) > 4000) restoreSession();
    if (document.visibilityState === 'visible' && IS_NATIVE) NativeIsland.refreshPermission();
  });

  /* ---------------- Google Sign-In ---------------- */
  function applyMobileGoogleAuth(res) {
    if (res && res.ok && res.user && res.token) {
      state.token = res.token;
      state.user = res.user;
      LS.set('vb_m_token', res.token);
      LS.set('vb_m_user', res.user);
      return true;
    }
    return false;
  }

  function browserPlugin() {
    return IS_NATIVE && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Browser ? window.Capacitor.Plugins.Browser : null;
  }

  async function googleLoginMobile() {
    if (googleBusy) return;
    if (state.info && state.info.google === false) {
      state.profileError = 'Вход через Google ещё не настроен (нужен OAuth client_id Google).';
      render();
      return;
    }
    googleBusy = true;
    state.profileBusy = true;
    state.profileError = '';
    render();
    const nativeOk = IS_NATIVE && state.info && state.info.googleAndroid && browserPlugin();
    try {
      if (nativeOk) {
        const start = await apiPost('/m/api/google/start', { native: true, scheme: APP_SCHEME });
        if (!start || !start.ok || !start.url) throw new Error((start && start.error) || 'Вход через Google недоступен');
        await browserPlugin().open({ url: start.url, presentationStyle: 'popover' });
        googleBusy = false;
        state.profileBusy = false;
        render();
        return;
      }
      // Flows universally everywhere (mobile browser & APK): Google window opens on the PC with VexBeat running.
      const started = await apiPost('/m/api/google/pc', {});
      if (!started || !started.ok || !started.id) throw new Error((started && started.error) || 'Вход через Google недоступен');
      toast('Подтверди вход в окне Google на компьютере');
      let done = false;
      for (let i = 0; i < 180 && googleBusy; i++) {
        await new Promise((res) => setTimeout(res, 1500));
        if (!googleBusy) break;
        let st = null;
        try {
          st = await apiGet('/m/api/google/pc/status?id=' + encodeURIComponent(started.id));
        } catch {
          continue;
        }
        if (!st || !st.ok) {
          state.profileError = (st && st.error) || '';
          if (state.profileError) break;
          continue;
        }
        if (st.pending) continue;
        done = true;
        if (st.token && st.user) {
          applyMobileGoogleAuth(st);
          await pullCloudLibrary();
          toast('Вы вошли через Google');
        } else {
          state.profileError = st.error || 'Не удалось войти через Google';
        }
        break;
      }
      if (!done && googleBusy) state.profileError = 'Время ожидания истекло. Попробуй ещё раз.';
    } catch (e) {
      state.profileError = String((e && e.message) || e) || 'Не удалось открыть вход через Google';
    }
    googleBusy = false;
    state.profileBusy = false;
    render();
  }

  async function cancelGoogleMobile() {
    googleBusy = false;
    state.profileBusy = false;
    state.profileError = '';
    render();
    return true;
  }

  function tryGoogleCallback() {
    try {
      const sp = new URLSearchParams(location.search);
      const h = location.hash && location.hash.length > 1 ? new URLSearchParams(location.hash.slice(1)) : null;
      if (!sp.get('code') && !sp.get('error') && h && (h.get('code') || h.get('error'))) {
        (h.get('code') || h.get('error')).split('&').forEach((kv) => {
          const i = kv.indexOf('=');
          if (i > 0) sp.append(kv.slice(0, i), kv.slice(i + 1));
        });
      }
      return sp;
    } catch {
      return new URLSearchParams();
    }
  }

  async function finishGoogleCallback(sp) {
    if (!sp || (!sp.get('code') && !sp.get('error') && !sp.get('state'))) return false;
    if (sp.get('vexproto') !== 'vexbeat' && sp.get('vexproto') !== 'cap') return false;
    const native = sp.get('vexproto') === 'vexbeat';
    const scheme = (sp.get('vexscheme') || APP_SCHEME).toLowerCase();
    const oauthState = sp.get('state') || '';
    const code = sp.get('code') || '';
    const err = sp.get('error') || '';
    try {
      history.replaceState({}, '', location.pathname);
    } catch {}
    if (!oauthState || (!code && !err)) return false;
    state.profileBusy = true;
    state.profileError = '';
    googleBusy = false;
    render();
    try {
      const cb = native
        ? `${scheme}:/oauth2redirect?vexproto=vexbeat&vexscheme=${encodeURIComponent(scheme)}&state=${encodeURIComponent(oauthState)}${err ? '&error=' + encodeURIComponent(err) : '&code=' + encodeURIComponent(code)}`
        : `https://localhost/oauth2redirect?vexproto=cap&state=${encodeURIComponent(oauthState)}${err ? '&error=' + encodeURIComponent(err) : '&code=' + encodeURIComponent(code)}`;
      const res = await apiPost('/m/api/google/callback', { callback: cb, scheme, state: oauthState, code, error: err });
      if (res && res.ok && res.user && res.token) {
        applyMobileGoogleAuth(res);
        await pullCloudLibrary();
        state.profileMode = 'login';
        toast('Вы вошли через Google');
      } else if (res && !res.ok && /Ссылка устарела/i.test(res.error || '')) {
        state.profileError = res.error;
      } else {
        state.profileError = (res && res.error) || 'Не удалось войти через Google';
      }
    } catch {
      state.profileError = 'Сервер недоступен. Проверь соединение.';
    }
    state.profileBusy = false;
    render();
    return true;
  }

  function handleGoogleDeepLink(rawUrl) {
    try {
      if (!rawUrl) return false;
      const url = new URL(String(rawUrl));
      const h = new URLSearchParams(url.hash && url.hash.length > 1 ? url.hash.slice(1) : '');
      const p = url.searchParams;
      if (!p.get('code') && !p.get('error') && (h.get('code') || h.get('error'))) {
        h.forEach((v, k) => p.append(k, v));
      }
      if (!p.get('vexproto')) return false;
      try { const bp = browserPlugin(); if (bp && typeof bp.close === 'function') Promise.resolve(bp.close()).catch(function () {}); } catch {}
      finishGoogleCallback(p);
      return true;
    } catch {
      return false;
    }
  }

  window.addEventListener('appUrlOpen', (e) => { handleGoogleDeepLink(e && e.url); });

  (function hookCapacitorDeepLinks() {
    try {
      const cap = window.Capacitor;
      const CapApp = cap && cap.Plugins && cap.Plugins.App;
      if (!CapApp) return;
      if (typeof CapApp.addListener === 'function') {
        CapApp.addListener('appUrlOpen', (ev) => { handleGoogleDeepLink(ev && ev.url); });
      }
      if (typeof CapApp.getLaunchUrl === 'function') {
        CapApp.getLaunchUrl().then((res) => { if (res && res.url) handleGoogleDeepLink(res.url); }).catch(() => {});
      }
    } catch {}
  })();

  /* ---------------- Native media session (Android notification / quick panel) ---------------- */
  const NativeMedia = {
    plugin: null,
    available: false,
    lastSync: 0,
    lastKey: '',
    init() {
      const cap = window.Capacitor;
      if (!IS_NATIVE || !cap || !cap.isNativePlatform || !cap.isNativePlatform()) return;
      const P = cap.Plugins && cap.Plugins.VexMedia;
      if (!P) return;
      this.plugin = P;
      this.available = true;
      try {
        if (typeof P.addListener === 'function') {
          P.addListener('mediaAction', (d) => {
            const a = d && d.action;
            if (!a) return;
            if (a === 'seek') {
              if (d.positionMs != null) { try { audio.currentTime = Number(d.positionMs) / 1000; } catch (e) {} }
              return;
            }
            handleAction(a, null, { stopPropagation() {} });
          });
        }
      } catch (e) {}
    },
    sync(force) {
      if (!this.plugin) return;
      const now = Date.now();
      if (!force && now - this.lastSync < 450) return;
      const t = state.current;
      const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : (t && t.durationSec) || 0;
      const cur = audio.currentTime || 0;
      const payload = {
        hasTrack: Boolean(t),
        title: t ? String(t.title || '') : '',
        artist: t ? String(t.artist || '') : '',
        cover: t && t.cover ? String(t.cover) : '',
        playing: Boolean(state.playing),
        liked: Boolean(t && isLiked(t.id)),
        progress: dur > 0 ? Math.max(0, Math.min(1, cur / dur)) : 0,
        positionMs: Math.round(cur * 1000),
        durationMs: Math.round(dur * 1000),
        curText: fmtDur(cur),
        durText: fmtDur(dur),
      };
      const key = JSON.stringify(payload);
      if (!force && key === this.lastKey) return;
      this.lastKey = key;
      this.lastSync = now;
      try {
        this.plugin.update(payload).catch(() => {});
      } catch (e) {}
    },
  };

  /* ---------------- Native overlay island (Android) ---------------- */
  const NativeIsland = {
    plugin: null,
    listener: null,
    permission: false,
    available: false,
    queueTimer: 0,
    lastSync: 0,
    lastKey: '',
    init() {
      const cap = window.Capacitor;
      if (!IS_NATIVE || !cap || !cap.isNativePlatform || !cap.isNativePlatform()) return;
      const P = cap.Plugins && cap.Plugins.VexIsland;
      if (!P) return;
      this.plugin = P;
      this.available = true;
      try {
        if (typeof P.addListener === 'function') {
          this.listener = P.addListener('action', (d) => {
            const action = d && d.action;
            if (!action) return;
            if (action === 'open-sheet') {
              if (state.current) {
                state.sheet = true;
                state.islandOpen = false;
                renderIsland();
                renderSheet();
              }
              return;
            }
            if (action === 'island-open') {
              state.islandOpen = true;
              renderIsland();
              return;
            }
            if (action === 'island-close') {
              state.islandOpen = false;
              renderIsland();
              return;
            }
            handleAction(action, null, { stopPropagation() {} });
          });
        }
        P.checkPermission().then((r) => {
          this.permission = Boolean(r && r.granted);
          this.sync();
          try { render(); } catch (e) {}
        }).catch(() => {});
      } catch (e) {}
    },
    wanted() {
      return Boolean(IS_NATIVE && this.plugin && this.permission && state.current && state.prefs.island !== false && state.prefs.islandOverlay !== false);
    },
    sync(force) {
      if (!this.plugin) return;
      const want = this.wanted();
      const now = Date.now();
      if (!force && !want && !this._wasOn) return;
      if (!want && !this._wasOn && now - this.lastSync < 500) return;
      const t = state.current;
      const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : (t && t.durationSec) || 0;
      const cur = audio.currentTime || 0;
      const payload = {
        enabled: want,
        hasTrack: Boolean(t),
        title: t ? String(t.title || '') : '',
        artist: t ? String(t.artist || '') : '',
        cover: t && t.cover ? String(t.cover) : '',
        playing: Boolean(state.playing),
        loading: Boolean(state.loadingTrack),
        liked: Boolean(t && isLiked(t.id)),
        progress: dur > 0 ? Math.max(0, Math.min(1, cur / dur)) : 0,
        curText: fmtDur(cur),
        durText: fmtDur(dur),
      };
      const key = JSON.stringify(payload);
      const need = force || now - this.lastSync > 500;
      if (!need && key === this.lastKey) return;
      this.lastKey = key;
      this.lastSync = now;
      this._wasOn = payload.enabled;
      try {
        this.plugin.update(payload).then((r) => {
          if (r && typeof r.granted === 'boolean' && r.granted !== this.permission) {
            this.permission = r.granted;
            if (this._wasOn && !r.granted) toast('Разреши «Поверх других окон», чтобы островок показывался в других приложениях');
          }
        }).catch(() => {});
      } catch (e) {}
    },
    requestPermission() {
      if (!this.plugin) return Promise.resolve(false);
      return this.plugin.requestPermission().then((r) => {
        this.permission = Boolean(r && r.granted);
        this.sync(true);
        return this.permission;
      }).catch(() => false);
    },
    refreshPermission() {
      if (!this.plugin) return;
      this.plugin.checkPermission().then((r) => {
        const g = Boolean(r && r.granted);
        if (g !== this.permission) {
          this.permission = g;
          try { render(); } catch (e) {}
          this.sync(true);
        }
      }).catch(() => {});
    },
  };

  /* ---------------- Events ---------------- */
  function updateProgressUi() {
    const cur = audio.currentTime || 0;
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : (state.current && state.current.durationSec) || 0;
    const sc = $('#seekCur');
    if (sc) sc.textContent = fmtDur(cur);
    const sr = $('#seekRest');
    if (sr) sr.textContent = '-' + fmtDur(Math.max(0, dur - cur));
    const range = $('#seekRange');
    if (range && !range.dataset.drag) {
      range.value = String(Math.floor(cur));
      paintSeek(range, seekPctOf(cur, dur));
    }
    const bar = $('#icBar');
    if (bar) bar.style.width = (dur > 0 ? Math.max(0, Math.min(100, (cur / dur) * 100)) : 0).toFixed(2) + '%';
    const ic = $('#icCur');
    if (ic) ic.textContent = fmtDur(cur);
    const id = $('#icDur');
    if (id && dur) id.textContent = fmtDur(dur);
    const mt = $('#mmixTime');
    if (mt) mt.textContent = fmtDur(cur);
    if (NativeIsland.available) {
      const now = Date.now();
      if (now - NativeIsland.lastSync > 400) NativeIsland.sync();
    }
    if (NativeMedia.available) NativeMedia.sync();
    if (state.lyrics && state.lyrics.open) updateLyricsUi(cur);
  }

  async function handleAction(action, el, e) {
    switch (action) {
      case 'tab': {
        const tab = el.dataset.tab || 'library';
        haptic(6);
        state.tab = tab;
        if (tab !== 'library') { state.playlistId = null; state.mediaSub = ''; }
        state.filterOpen = false;
        state.islandOpen = false;
        render();
        resetScroll();
        if (tab === 'search') setTimeout(() => { const i = $('#searchInput'); if (i && !state.q) i.focus(); }, 50);
        return;
      }
      case 'open-profile':
        state.tab = 'profile';
        render();
        resetScroll();
        return;
      case 'back-settings':
      case 'open-settings':
        state.tab = 'settings';
        state.playlistId = null;
        state.mediaSub = '';
        render();
        resetScroll();
        return;
      case 'open-wave-settings':
        openWaveSettingsModal();
        return;
      case 'sleep-timer': {
        openModal(`<h3 class="modal-title">Таймер сна</h3><p class="modal-lead">Воспроизведение остановится через выбранное время. Доступно с VexBeat Plus.</p><div class="chips sleep-chips">${[15, 30, 45, 60].map((m) => `<button class="chip ${state.sleepAt && Math.round((state.sleepAt - Date.now()) / 60000) === m ? 'active' : ''}" data-action="sleep-set" data-min="${m}">${m} мин</button>`).join('')}</div><button class="btn btn-ghost btn-block" data-action="sleep-set" data-min="0">Выключить</button><button class="btn btn-ghost btn-block modal-close" data-action="close-modal">Закрыть</button>`);
        return;
      }
      case 'sleep-set':
        closeModal();
        if (!isPlusUser()) { renderPlusModal(); toast('Таймер сна — в VexBeat Plus'); return; }
        setSleepTimer(Number(el.dataset.min) || 0);
        return;
      case 'open-plus':
        renderPlusModal();
        return;
      case 'open-notifications':
        openSettingModal('notifications');
        return;
      case 'open-setting':
        openSettingModal(el.dataset.modal || '');
        return;
      case 'open-queue':
        openQueueModal();
        return;
      case 'open-telegram':
        window.open('https://t.me/vexbeeaat', '_blank', 'noopener');
        return;
      case 'close-modal':
        closeModal();
        return;
      case 'toggle-filter':
        haptic(6);
        state.filterOpen = !state.filterOpen;
        renderTabContent();
        return;
      case 'media-filter':
        haptic(6);
        state.mediaFilter = el.dataset.filter || 'all';
        state.filterOpen = false;
        state.mediaSub = '';
        state.playlistId = null;
        renderTabContent();
        return;
      case 'media-view':
        haptic(6);
        state.mediaView = state.mediaView === 'grid' ? 'list' : 'grid';
        if (state.mediaFilter === 'all' || state.mediaFilter === 'albums' || state.mediaFilter === 'artists') state.mediaFilter = 'tracks';
        renderTabContent();
        return;
      case 'media-sort':
        haptic(6);
        state.sortAlpha = !state.sortAlpha;
        renderTabContent();
        toast(state.sortAlpha ? 'Сортировка: по алфавиту' : 'Сортировка: по умолчанию');
        return;
      case 'open-media-sub':
        haptic(6);
        state.mediaSub = el.dataset.sub || '';
        state.playlistId = null;
        state.filterOpen = false;
        renderTabContent();
        resetScroll();
        return;
      case 'media-back':
        state.mediaSub = '';
        state.playlistId = null;
        renderTabContent();
        resetScroll();
        return;
      case 'close-playlist':
        state.playlistId = null;
        renderTabContent();
        return;
      case 'play-list': {
        const list = listByName(el.dataset.list || '');
        if (list && list.length) await playQueue(list, 0);
        else toast('Пока нечего играть');
        return;
      }
      case 'search-shelf':
        state.q = el.dataset.query || '';
        doSearch(state.q, true);
        return;
      case 'mixes-refresh':
        haptic(8);
        if (state.shelfBusy) return;
        await loadShelfCovers(true);
        toast('Подборки обновлены');
        return;
      case 'start-mix':
        haptic(8);
        state.waveMood = el.dataset.mood || 'auto';
        await startWave(false);
        return;
      case 'import-music':
        openImportModal();
        return;
      case 'import-run':
        await importFromLink();
        return;
      case 'play': {
        const list = listByName(el.dataset.list || '');
        const idx = Number(el.dataset.idx);
        if (list && list[idx]) {
          const m = $('#modal');
          if (m && !m.hidden) closeModal();
          await playQueue(list, idx);
        }
        return;
      }
      case 'toggle-play':
        haptic(6);
        togglePlay();
        return;
      case 'next':
        haptic(6);
        nextTrack();
        return;
      case 'prev':
        haptic(6);
        prevTrack();
        return;
      case 'cycle-repeat':
        haptic(8);
        state.repeat = state.repeat === 'off' ? 'all' : state.repeat === 'all' ? 'one' : 'off';
        renderSheet();
        toast(state.repeat === 'off' ? 'Повтор выключен' : state.repeat === 'all' ? 'Повтор очереди' : 'Повтор одного трека');
        return;
      case 'toggle-shuffle':
        haptic(8);
        state.shuffle = !state.shuffle;
        renderSheet();
        toast(state.shuffle ? 'Перемешивание включено' : 'Перемешивание выключено');
        return;
      case 'like':
        e.stopPropagation();
        haptic(8);
        toggleLike(el.dataset.id);
        return;
      case 'like-current':
        haptic(8);
        if (state.current) toggleLike(state.current.id);
        return;
      case 'wave-like':
        haptic(8);
        if (state.current) toggleLike(state.current.id);
        return;
      case 'wave-dislike': {
        haptic(14);
        if (!state.current) { await startWave(false); return; }
        const disliked = state.current;
        state.banned = state.banned || {};
        state.banned[disliked.id] = true;
        state.disliked = state.disliked || { ids: {}, artists: {} };
        state.disliked.ids = state.disliked.ids || {};
        state.disliked.artists = state.disliked.artists || {};
        state.disliked.ids[disliked.id] = true;
        if (disliked.artist) state.disliked.artists[String(disliked.artist).toLowerCase()] = true;
        LS.set('vb_m_wave_dislike', state.disliked);
        toast('Больше не покажем');
        if (state.queue.filter((t) => !state.banned[t.id]).length) nextTrack();
        else { state.wave = null; state.current = null; state.queue = []; state.idx = -1; audio.pause(); render(); }
        return;
      }
      case 'wave-main':
        haptic(8);
        if (!state.current) await startWave(false);
        else togglePlay();
        return;
      case 'start-wave':
        haptic(8);
        await startWave(false);
        return;
      case 'add-current':
        if (state.current) openAddToPlaylist(state.current);
        return;
      case 'add-to-playlist': {
        const t = findTrackById(el.dataset.id);
        if (t) openAddToPlaylist(t);
        return;
      }
      case 'open-sheet':
        state.sheet = true;
        state.islandOpen = false;
        state.filterOpen = false;
        renderSheet();
        renderIsland();
        return;
      case 'close-sheet':
        state.sheet = false;
        renderSheet();
        renderIsland();
        return;
      case 'island-toggle':
        haptic(8);
        state.islandOpen = !state.islandOpen;
        renderIsland();
        return;
      case 'island-permission':
        haptic(8);
        NativeIsland.requestPermission().then((ok) => {
          if (ok) toast('Разрешение выдано');
          else toast('Выдай разрешение «Поверх других окон» в настройках');
        });
        return;
      case 'island-open-sheet':
        state.islandOpen = false;
        state.sheet = true;
        renderIsland();
        renderSheet();
        return;
      case 'clear-search':
        state.q = '';
        state.search = null;
        { const inp = $('#searchInput'); if (inp) inp.value = ''; }
        renderTabContent();
        setTimeout(() => { const i = $('#searchInput'); if (i) i.focus(); }, 30);
        return;
      case 'search-query':
        state.q = el.dataset.query || '';
        doSearch(state.q, true);
        return;
      case 'wave-mood': {
        state.waveMood = el.dataset.mood || 'auto';
        const m = $('#modal');
        if (m && !m.hidden) openWaveSettingsModal();
        else renderTabContent();
        return;
      }
      case 'wave-start':
        closeModal();
        await startWave(false);
        return;
      case 'open-playlist':
        state.playlistId = el.dataset.id || null;
        state.mediaSub = '';
        renderTabContent();
        resetScroll();
        return;
      case 'play-playlist': {
        const p = state.library.playlists.find((x) => x.id === el.dataset.id);
        if (p && p.tracks.length) await playQueue(p.tracks, 0);
        else toast('В плейлисте пока пусто');
        return;
      }
      case 'delete-playlist': {
        state.library.playlists = state.library.playlists.filter((p) => p.id !== el.dataset.id);
        state.playlistId = null;
        saveLib();
        renderTabContent();
        toast('Плейлист удалён');
        return;
      }
      case 'new-playlist': {
        const name = window.prompt('Название плейлиста');
        if (name && name.trim()) {
          createPlaylist(name);
          state.mediaFilter = 'playlists';
          state.mediaSub = '';
          state.playlistId = null;
          renderTabContent();
          toast('Плейлист создан');
        }
        return;
      }
      case 'new-playlist-for': {
        const name = window.prompt('Название плейлиста');
        if (name && name.trim()) {
          const p = createPlaylist(name);
          if (p && state.pendingTrack) {
            if (!p.tracks.some((t) => t.id === state.pendingTrack.id)) p.tracks.push(state.pendingTrack);
            saveLib();
            closeModal();
            toast('Добавлено в «' + p.name + '»');
            renderTabContent();
          }
        }
        return;
      }
      case 'pick-playlist': {
        const p = state.library.playlists.find((x) => x.id === el.dataset.id);
        if (p && state.pendingTrack && !p.tracks.some((t) => t.id === state.pendingTrack.id)) {
          p.tracks.push(state.pendingTrack);
          saveLib();
          toast('Добавлено в «' + p.name + '»');
        }
        closeModal();
        return;
      }
      case 'profile-mode':
        state.profileMode = state.profileMode === 'register' ? 'login' : 'register';
        state.profileError = '';
        renderTabContent();
        return;
      case 'google-login':
        await googleLoginMobile();
        return;
      case 'google-cancel':
        await cancelGoogleMobile();
        return;
      case 'save-server': {
        const input = $('#srvAddr');
        const v = normalizeServer(input && input.value);
        if (!v) { toast('Введи адрес, например 192.168.0.185'); return; }
        LS.set(SERVER_KEY, v);
        closeModal();
        await loadInfo();
        if (state.info && state.info.ok) toast('Подключено: ' + v);
        else toast('Сервер ' + v + ' не отвечает');
        if (state.token) restoreSession();
        loadShelfCovers(false);
        render();
        return;
      }
      case 'sync-now': {
        if (!state.token) return;
        toast('Синхронизация…');
        await restoreSession();
        toast('Библиотека синхронизирована');
        return;
      }
      case 'logout-cloud':
        logoutCloud();
        return;
      case 'toggle-lyrics': {
        const ly = state.lyrics;
        ly.open = !ly.open;
        haptic(6);
        renderSheet();
        if (ly.open) loadLyrics();
        return;
      }
      case 'share-current': {
        haptic(8);
        if (state.current) openShareModal(state.current);
        return;
      }
      case 'copy-share-link': {
        await copyShareLink();
        return;
      }
      case 'native-share-link': {
        if (state.shareLink && navigator.share && state.current) {
          try { await navigator.share({ title: state.current.title + ' — ' + state.current.artist, text: 'Послушай в VexBeat', url: state.shareLink }); } catch {}
        }
        return;
      }
      case 'lyrics-retry': {
        const ly = state.lyrics;
        ly.data = null;
        ly.key = '';
        ly.error = '';
        ly.lines = null;
        ly.active = -1;
        loadLyrics();
        return;
      }
      case 'lyr-seek': {
        if (!el.dataset.t) return;
        const t = Number(el.dataset.t);
        if (!Number.isFinite(t)) return;
        haptic(6);
        try { audio.currentTime = t; } catch {}
        if (audio.paused) audio.play().catch(() => {});
        const ly = state.lyrics;
        ly.active = -1;
        updateLyricsUi(t, true);
        return;
      }
      default:
        return;
    }
  }

  document.addEventListener('click', (e) => {
    const modal = $('#modal');
    if (modal && !modal.hidden && e.target === modal) { closeModal(); return; }
    if (state.filterOpen && !e.target.closest('.media-left')) {
      state.filterOpen = false;
      renderTabContent();
    }
    if (state.islandOpen && !e.target.closest('#island')) {
      state.islandOpen = false;
      renderIsland();
    }
    const el = e.target.closest('[data-action]');
    if (!el) return;
    handleAction(el.dataset.action, el, e);
  });

  document.addEventListener('load', (e) => {
    const t = e.target;
    if (t && t.tagName === 'IMG' && t.naturalWidth > 0 && t.parentElement && t.parentElement.querySelector('.cover-fallback')) t.parentElement.classList.add('has-cover');
  }, true);
  document.addEventListener('error', (e) => {
    const t = e.target;
    if (t && t.tagName === 'IMG' && t.parentElement && t.parentElement.querySelector('.cover-fallback')) {
      t.style.display = 'none';
      t.parentElement.classList.remove('has-cover');
    }
  }, true);
  document.addEventListener('submit', (e) => {
    if (e.target && e.target.id === 'authForm') {
      e.preventDefault();
      doAuthSubmit(e.target);
    }
  });
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (!t || !t.id) return;
    if (t.id === 'searchInput') {
      const v = t.value;
      const c = $('#searchClear'); if (c) c.style.display = v ? '' : 'none';
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => { doSearch(v, false); }, 450);
      return;
    }
    if (t.dataset && t.dataset.waveParam === 'energy') {
      state.waveEnergy = Number(t.value) || 0;
      const b = $('#wEnergyVal');
      if (b) b.textContent = String(state.waveEnergy);
      return;
    }
    if (t.dataset && t.dataset.waveParam === 'novelty') {
      state.waveNovelty = Number(t.value) || 0;
      const b = $('#wNoveltyVal');
      if (b) b.textContent = String(state.waveNovelty);
      return;
    }
    if (t.id === 'seekRange') {
      t.dataset.drag = '1';
      const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : Number(t.max) || 0;
      const v = Number(t.value) || 0;
      paintSeek(t, seekPctOf(v, dur));
      const c = $('#seekCur');
      if (c) c.textContent = fmtDur(v);
      const r = $('#seekRest');
      if (r) r.textContent = '-' + fmtDur(Math.max(0, dur - v));
    }
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (!t) return;
    if (t.dataset && t.dataset.pref) {
      state.prefs[t.dataset.pref] = Boolean(t.checked);
      LS.set('vb_m_prefs', state.prefs);
      haptic(8);
      applyPrefs();
      if (IS_NATIVE && NativeIsland.available && t.checked && (t.dataset.pref === 'island' || t.dataset.pref === 'islandOverlay') && state.current && !NativeIsland.permission) {
        NativeIsland.requestPermission();
      }
      return;
    }
    if (!t.id) return;
    if (t.id === 'searchInput') {
      clearTimeout(searchTimer);
      doSearch(t.value, true);
      return;
    }
    if (t.id === 'wLang') {
      state.waveLang = t.value || 'any';
      return;
    }
    if (t.id === 'seekRange') {
      delete t.dataset.drag;
      const v = Number(t.value) || 0;
      if (Number.isFinite(audio.duration)) audio.currentTime = v;
      updateProgressUi();
      return;
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.target && e.target.id === 'searchInput' && e.key === 'Enter') {
      e.preventDefault();
      clearTimeout(searchTimer);
      doSearch(e.target.value, true);
      e.target.blur();
    }
  });

  /* ---------------- Boot ---------------- */
  function applyIslandParam() {
    try {
      const params = new URLSearchParams(location.search);
      const v = params.get('island');
      if (!v) return;
      const num = Number(v);
      const px = Number.isFinite(num) && num >= 20 ? num + 'px' : '59px';
      document.documentElement.style.setProperty('--sat', px);
    } catch {}
  }

  async function loadInfo() {
    try {
      const info = await apiGet('/m/api/info');
      if (info && info.ok) {
        state.info = info;
        renderTabContent();
        render();
      }
    } catch {}
  }

  function openServerModal() {
    openModal(`
      <h3 class="modal-title">Подключение к VexBeat</h3>
      <p class="modal-lead">Введи IP компьютера, где запущен VexBeat, или домен сервера. Порт по умолчанию — 5197.</p>
      <div class="field"><label for="srvAddr">Адрес сервера</label><input id="srvAddr" type="text" inputmode="url" autocomplete="off" placeholder="192.168.0.185" value="${esc(serverBase())}" /></div>
      <button class="btn btn-primary btn-block" type="button" data-action="save-server">Подключиться</button>
      <button class="btn btn-ghost btn-block modal-close" type="button" data-action="close-modal" style="margin-top:8px">Позже</button>
    `);
  }

  async function boot() {
    applyIslandParam();
    if (IS_NATIVE && !serverBase()) {
      const params = new URLSearchParams(location.search);
      const fromLink = params.get('server');
      if (fromLink) {
        const v = normalizeServer(fromLink);
        if (v) LS.set(SERVER_KEY, v);
      }
    }
    applyPrefs();
    loadInfo();
    loadShelfCovers(false);
    if (IS_NATIVE && !serverBase()) {
      setTimeout(openServerModal, 400);
      return;
    }
    const pendingGoogle = tryGoogleCallback();
    if (pendingGoogle.get('vexproto') && (pendingGoogle.get('code') || pendingGoogle.get('error'))) {
      state.tab = 'profile';
      await finishGoogleCallback(pendingGoogle);
      return;
    }
    const sharedOpened = await openSharedTrack();
    if (state.token) restoreSession();
  }

  function startIslandBridge() {
    try {
      NativeMedia.init();
      if (NativeMedia.available) {
        NativeMedia.sync(true);
        setInterval(() => { if (NativeMedia.available && document.visibilityState === 'visible') NativeMedia.sync(); }, 1000);
      }
    } catch (e) {}
    try {
      NativeIsland.init();
      if (NativeIsland.available) {
        NativeIsland.sync(true);
        setInterval(() => { if (NativeIsland.available && document.visibilityState === 'visible') NativeIsland.sync(); }, 1000);
      }
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  startIslandBridge();

})();
