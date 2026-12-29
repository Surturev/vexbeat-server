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
    auto: ['популярная музыка', 'hits', 'pop', 'rock hits', 'electronic dance'],
  };
  const MOODS = [
    ['auto', 'Авто'],
    ['electronic', 'Электроника'],
    ['pop', 'Поп'],
    ['rock', 'Рок'],
    ['hiphop', 'Хип-хоп'],
    ['jazz', 'Джаз'],
    ['classical', 'Классика'],
    ['chill', 'Чилл'],
    ['workout', 'Спорт'],
  ];

  const state = {
    tab: 'home',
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
    lyrics: { open: false, key: '', loading: false, data: null, error: '' },
    pendingTrack: null,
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
  function isPlusUser() {
    const u = state.user;
    return Boolean(u && (u.plan === 'plus' || u.plan === 'pro'));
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
    state.lyrics = { open: false, key: '', loading: false, data: null, error: '' };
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
  function nextTrack() {
    if (!state.queue.length) return;
    state.idx = (state.idx + 1) % state.queue.length;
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
  audio.addEventListener('play', () => { state.playing = true; renderMini(); renderSheet(); });
  audio.addEventListener('pause', () => { state.playing = false; renderMini(); renderSheet(); });
  audio.addEventListener('ended', () => nextTrack());
  function seekPctOf(value, dur) {
    const d = Number.isFinite(dur) && dur > 0 ? dur : 0;
    if (!d) return 0;
    return Math.max(0, Math.min(100, (Number(value) || 0) / d * 100));
  }
  function paintSeek(range, pct) {
    if (!range) return;
    range.style.setProperty('--pct', (Math.round(pct * 100) / 100) + '%');
  }
  audio.addEventListener('timeupdate', () => {
    const cur = audio.currentTime || 0;
    const el = $('#seekCur');
    if (el) el.textContent = fmtDur(cur);
    const range = $('#seekRange');
    if (range && !range.dataset.drag) {
      range.value = String(Math.floor(cur));
      paintSeek(range, seekPctOf(cur, audio.duration));
    }
  });
  audio.addEventListener('loadedmetadata', () => {
    const d = $('#seekDur');
    if (d && Number.isFinite(audio.duration)) d.textContent = fmtDur(audio.duration);
    const range = $('#seekRange');
    if (range && Number.isFinite(audio.duration)) {
      range.max = String(Math.max(1, Math.floor(audio.duration)));
      if (!range.dataset.drag) paintSeek(range, seekPctOf(audio.currentTime || 0, audio.duration));
    }
  });
  audio.addEventListener('durationchange', () => {
    const range = $('#seekRange');
    if (range && Number.isFinite(audio.duration) && !range.dataset.drag) paintSeek(range, seekPctOf(audio.currentTime || 0, audio.duration));
  });

  /* ---------------- Views ---------------- */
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
  function shelfHtml(list, listName) {
    if (!list || !list.length) return '';
    return `<div class="shelf">${list
      .map(
        (t, i) => `<button class="shelf-card" data-action="play" data-list="${esc(listName)}" data-idx="${i}">
      <span class="shelf-cover">${coverHtml(t)}</span>
      <span class="shelf-title">${esc(t.title)}</span>
      <span class="shelf-artist">${esc(t.artist)}</span>
    </button>`
      )
      .join('')}</div>`;
  }
  function findTrackById(id) {
    const lists = [
      state.search && state.search.tracks ? state.search.tracks : [],
      state.wave && state.wave.tracks ? state.wave.tracks : [],
      state.home && state.home.chartTracks ? state.home.chartTracks : [],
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
    if (name === 'chart') return (state.home && state.home.chartTracks) || [];
    if (name === 'recent') return state.library.recent;
    if (name === 'liked') return state.library.liked;
    if (name === 'search') return (state.search && state.search.tracks) || [];
    if (name === 'wave') return (state.wave && state.wave.tracks) || [];
    if (name.startsWith('pl:')) {
      const p = state.library.playlists.find((x) => x.id === name.slice(3));
      return p ? p.tracks : [];
    }
    return [];
  }

  function greeting() {
    const h = new Date().getHours();
    if (h < 5) return 'Доброй ночи';
    if (h < 12) return 'Доброе утро';
    if (h < 18) return 'Добрый день';
    return 'Добрый вечер';
  }

  function renderHome() {
    const h = state.home || {};
    const chart = (h.chartTracks || []).slice(0, 10);
    const recent = state.library.recent.slice(0, 10);
    return `
      <section class="hero" data-action="start-wave" role="button" aria-label="Включить волну">
        <canvas id="waveCanvas" class="hero-canvas" aria-hidden="true"></canvas>
        <div class="hero-inner">
          <span class="hero-kicker">Моя волна</span>
          <h1 class="hero-title">${esc(greeting())}</h1>
          <button class="hero-play" data-action="start-wave">${ICON.play}<span>Включить волну</span></button>
          <button class="hero-tune" data-action="open-wave-settings">Настроить волну</button>
        </div>
      </section>
      ${recent.length ? `<section class="section"><div class="section-head"><h2 class="section-title">Недавнее</h2><button class="section-link" data-action="tab" data-tab="library">Всё</button></div>${shelfHtml(recent, 'recent')}</section>` : ''}
      <section class="section">
        <div class="section-head"><h2 class="section-title">Популярное сейчас</h2></div>
        ${state.homeLoading ? '<div class="notice"><span class="spinner"></span> Загружаем…</div>' : chart.length ? trackListHtml(chart, 'chart', true) : `<div class="empty">${esc(state.homeError || 'Чарт недоступен')}</div>`}
      </section>`;
  }

  function renderSearch() {
    const res = state.search;
    const tracks = res && Array.isArray(res.tracks) ? res.tracks : [];
    const hist = state.library.searchHistory;
    return `
      <div class="search-box">
        ${ICON.search}
        <input id="searchInput" type="search" inputmode="search" enterkeyhint="search" placeholder="Треки, исполнители, жанры" value="${esc(state.q)}" autocomplete="off" autocapitalize="off" spellcheck="false" />
        ${state.q ? '<button class="search-clear" data-action="clear-search" aria-label="Очистить">×</button>' : ''}
      </div>
      ${hist.length && !state.q ? `<div class="section"><div class="section-head"><span class="muted">Недавние запросы</span></div><div class="chips">${hist.map((x) => `<button class="chip" data-action="search-query" data-query="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>` : ''}
      ${state.q && state.searchLoading ? '<div class="notice"><span class="spinner"></span> Ищем…</div>' : ''}
      ${state.q && state.searchError && !tracks.length ? `<div class="notice">Не удалось выполнить поиск: ${esc(state.searchError)}</div>` : ''}
      ${tracks.length ? `<div class="search-head"><span class="muted">Найдено ${tracks.length}</span></div>${trackListHtml(tracks, 'search')}` : ''}
      ${state.q && !state.searchLoading && !tracks.length && !state.searchError ? '<div class="empty">Ничего не найдено. Попробуй другой запрос.</div>' : ''}
      ${!state.q && !hist.length ? '<div class="empty">Введи название трека или исполнителя — VexBeat найдёт полные версии.</div>' : ''}`;
  }

  function renderWave() {
    const w = state.wave;
    return `
      <div class="sub-head"><button class="icon-btn" data-action="tab" data-tab="home" aria-label="Назад">${ICON.back}</button><h1 class="page-title">Моя волна</h1></div>
      <p class="muted sub-lead">Настрой настроение и параметры — подборка соберётся автоматически.</p>
      <div class="wave-card">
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
        <button class="btn btn-primary btn-block" data-action="wave-start" ${state.waveLoading ? 'disabled' : ''}>${state.waveLoading ? '<span class="spinner"></span> Собираю…' : ICON.wave + ' Запустить волну'}</button>
      </div>
      ${w && w.tracks && w.tracks.length ? `<section class="section"><div class="section-head"><h2 class="section-title">Треки в волне</h2><span class="muted">${w.tracks.length}</span></div>${trackListHtml(w.tracks, 'wave')}</section>` : ''}`;
  }

  function renderLibrary() {
    if (state.playlistId) {
      const p = state.library.playlists.find((x) => x.id === state.playlistId);
      if (!p) { state.playlistId = null; return renderLibrary(); }
      return `
        <div class="sub-head"><button class="icon-btn" data-action="close-playlist" aria-label="Назад">${ICON.back}</button><h1 class="page-title">${esc(p.name)}</h1></div>
        <div class="pl-actions">
          <button class="btn btn-primary" data-action="play-playlist" data-id="${esc(p.id)}">${ICON.play} Слушать</button>
          <button class="btn btn-ghost" data-action="delete-playlist" data-id="${esc(p.id)}">Удалить</button>
        </div>
        ${p.tracks.length ? trackListHtml(p.tracks, 'pl:' + p.id) : '<div class="empty">В плейлисте пока пусто. Добавляй треки кнопкой «+» в списках.</div>'}`;
    }
    const lib = state.library;
    const tab = state.libraryTab;
    let body = '';
    if (tab === 'liked') body = trackListHtml(lib.liked, 'liked');
    else if (tab === 'recent') body = trackListHtml(lib.recent, 'recent');
    else if (tab === 'playlists') {
      body = `
        <button class="btn btn-ghost btn-block" data-action="new-playlist" style="margin-bottom:12px">${ICON.plus} Новый плейлист</button>
        ${lib.playlists.length ? `<div class="pl-list">${lib.playlists.map((p) => `<button class="pl-card" data-action="open-playlist" data-id="${esc(p.id)}"><span class="pl-art">${esc(String(p.name || 'П').charAt(0).toUpperCase())}</span><span class="pl-copy"><b>${esc(p.name)}</b><span>${p.tracks.length} трек(ов)</span></span></button>`).join('')}</div>` : '<div class="empty">Плейлистов пока нет</div>'}`;
    }
    return `
      <h1 class="page-title">Моё</h1>
      <div class="seg">
        <button class="seg-btn ${tab === 'liked' ? 'active' : ''}" data-action="lib-tab" data-tab="liked">Любимые</button>
        <button class="seg-btn ${tab === 'playlists' ? 'active' : ''}" data-action="lib-tab" data-tab="playlists">Плейлисты</button>
        <button class="seg-btn ${tab === 'recent' ? 'active' : ''}" data-action="lib-tab" data-tab="recent">Недавнее</button>
      </div>${body}`;
  }

  function renderProfile() {
    const u = state.user;
    const plus = isPlusUser();
    const untilLabel = u && u.plusUntil ? new Date(u.plusUntil).toLocaleDateString('ru-RU') : '';
    const subValue = plus ? (u.plan === 'pro' ? 'PRO · навсегда' : 'PLUS до ' + untilLabel) : 'Free';
    const subRow = `<button class="list-row" data-action="open-plus"><span class="list-ico">${ICON.crown}</span><span class="list-label">Подписка</span><span class="list-val ${plus ? 'gold' : ''}">${esc(subValue)}</span></button>`;
    const setRow = `<button class="list-row" data-action="open-settings"><span class="list-ico">${ICON.gear}</span><span class="list-label">Настройки</span></button>`;
    const tgRow = `<button class="list-row" data-action="open-telegram"><span class="list-ico">${ICON.tg}</span><span class="list-label">Telegram-канал</span><span class="list-val">@vexbeeaat</span></button>`;
    if (u) {
      const plan = plus ? (u.plan === 'pro' ? 'PRO' : 'PLUS') : 'FREE';
      const syncRow = `<button class="list-row" data-action="sync-now"><span class="list-ico">${ICON.check}</span><span class="list-label">Библиотека синхронизируется</span><span class="list-val">Android · iPhone · ПК</span></button>`;
      const googleBadge = /@gmail\.com$/i.test(String(u.email || '')) ? '<span class="pf-provider">Google</span>' : '';
      return `
        <h1 class="page-title">Профиль</h1>
        <div class="pf-card">
          <div class="pf-avatar ${u.avatar ? 'has-photo' : ''}">${u.avatar ? `<img src="${esc(u.avatar)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : esc(String(u.name || 'V').charAt(0).toUpperCase())}</div>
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
          ${setRow}
          ${tgRow}
          <button class="list-row list-danger" data-action="logout-cloud"><span class="list-label">Выйти из аккаунта</span></button>
        </div>`;
    }
    const isLogin = state.profileMode !== 'register';
    const googleLabel = googleBusy
      ? (IS_NATIVE && state.info && state.info.googleAndroid ? 'Вход через Google…' : 'Подтверди вход на компьютере…')
      : 'Войти через Google';
    return `
      <h1 class="page-title">Профиль</h1>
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
      <div class="list-group">${subRow}${setRow}${tgRow}</div>`;
  }

  function renderSettings() {
    const u = state.user;
    const plus = isPlusUser();
    const untilLabel = u && u.plusUntil ? new Date(u.plusUntil).toLocaleDateString('ru-RU') : '';
    const planText = plus
      ? u.plan === 'pro'
        ? 'VexBeat Pro — навсегда. Все возможности открыты.'
        : `VexBeat Plus активна до ${untilLabel}. Продление и смена плана — через @${TG_SELLER} в Telegram.`
      : u
        ? 'Бесплатный план. Plus открывает визуалы, полное снятие цензуры, эквалайзер и офлайн-режим.'
        : 'Войди в аккаунт, чтобы оформить подписку. Plus открывает визуалы, полное снятие цензуры и другие возможности.';
    const perks = [
      'Золотой акцент: прогресс-бар, активные вкладки и кнопки',
      'Сияние обложки в плеере',
      '«Моя волна» с золотыми искрами',
      'Золотая рамка аватара и бейдж PLUS',
      'Полное снятие цензуры — ограниченные SoundCloud-треки играют полной версией',
    ];
    return `
      <div class="sub-head"><button class="icon-btn" data-action="tab" data-tab="profile" aria-label="Назад">${ICON.back}</button><h1 class="page-title">Настройки</h1></div>
      <div class="set-card set-plus">
        <div class="set-kicker">${ICON.crown}<span>Подписка</span></div>
        <p class="set-text">${esc(planText)}</p>
        <button class="btn ${plus ? 'btn-ghost' : 'btn-primary'} btn-block" data-action="open-plus">${ICON.crown} ${plus ? 'Управление подпиской' : 'Оформить Plus'}</button>
      </div>
      <div class="set-card">
        <div class="set-kicker">${ICON.star}<span>Визуалы Plus</span></div>
        <ul class="set-list">
          ${perks.map((p) => `<li class="${plus ? 'on' : ''}">${ICON.check}<span>${esc(p)}</span></li>`).join('')}
        </ul>
      </div>
      ${IS_NATIVE ? `
      <div class="set-card">
        <div class="set-kicker">${ICON.plus}<span>Сервер VexBeat</span></div>
        <p class="set-text">${serverBase() ? 'Адрес: ' + esc(serverBase()) : 'Адрес не указан. Нужен ПК с запущенным VexBeat.'}</p>
        <div class="field"><label for="srvAddr">IP или адрес ПК</label><input id="srvAddr" type="text" inputmode="url" autocomplete="off" placeholder="192.168.0.185" value="${esc(serverBase())}" /></div>
        <button class="btn btn-ghost btn-block" type="button" data-action="save-server">Сохранить адрес и переподключиться</button>
      </div>` : ''}
      <div class="list-group">
        <button class="list-row" data-action="open-telegram"><span class="list-ico">${ICON.tg}</span><span class="list-label">Telegram-канал</span><span class="list-val">@vexbeeaat</span></button>
      </div>
      <p class="set-foot">VexBeat · ${IS_NATIVE ? 'Android' : 'мобильная версия'}${state.info && state.info.version ? ' ' + esc(state.info.version) : ''}</p>`;
  }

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
            <li>${ICON.check}<span>Персональная «Моя волна» без лимитов.</span></li>
            <li>${ICON.check}<span>Эквалайзер, офлайн-режим и ранний доступ.</span></li>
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

  function renderTabContent() {
    const main = $('#main');
    if (!main) return;
    const active = document.activeElement;
    const focusId = active && active.id ? active.id : '';
    const caret = active && active.selectionStart != null ? active.selectionStart : null;
    const fns = { home: renderHome, search: renderSearch, wave: renderWave, library: renderLibrary, profile: renderProfile, settings: renderSettings };
    main.innerHTML = (fns[state.tab] || renderHome)();
    if (focusId === 'searchInput') {
      const el = $('#searchInput');
      if (el) {
        el.focus();
        try { el.setSelectionRange(caret == null ? el.value.length : caret, caret == null ? el.value.length : caret); } catch {}
      }
    }
    updateTabs();
    if (state.tab === 'home') initHeroCanvas();
  }

  function render() {
    syncPlusClass();
    renderTabContent();
    renderMini();
    renderSheet();
  }

  function renderTabs() {
    const nav = $('#tabbar');
    if (!nav) return;
    const tabs = [
      ['home', 'Главная', ICON.home],
      ['search', 'Поиск', ICON.search],
      ['library', 'Моё', ICON.heart],
      ['profile', 'Профиль', ICON.user],
    ];
    nav.innerHTML = tabs.map(([id, label, icon]) => `<button class="tab-btn ${state.tab === id ? 'active' : ''}" data-action="tab" data-tab="${id}">${icon}<span>${label}</span></button>`).join('');
  }
  function updateTabs() {
    document.querySelectorAll('#tabbar .tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === state.tab));
    const av = $('#topAvatar');
    if (av) av.textContent = String((state.user && state.user.name) || 'V').charAt(0).toUpperCase();
  }
  function renderMini() {
    const mp = $('#miniplayer');
    if (!mp) return;
    const t = state.current;
    if (!t) {
      mp.hidden = true;
      mp.innerHTML = '';
      return;
    }
    mp.hidden = false;
    mp.innerHTML = `
      <div class="mp-cover" data-action="open-sheet">${coverHtml(t)}</div>
      <div class="mp-copy" data-action="open-sheet"><b>${esc(t.title)}</b><span>${esc(t.artist)}</span></div>
      <button class="mp-btn" data-action="toggle-play" aria-label="Играть/Пауза">${state.loadingTrack ? '<span class="spinner"></span>' : state.playing ? ICON.pause : ICON.play}</button>
      <button class="mp-btn" data-action="next" aria-label="Следующий">${ICON.next}</button>`;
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
  function renderSheet() {
    const sheet = $('#sheet');
    if (!sheet) return;
    if (!state.sheet || !state.current) {
      sheet.hidden = true;
      sheet.innerHTML = '';
      return;
    }
    const t = state.current;
    const liked = isLiked(t.id);
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : t.durationSec || 0;
    const cur = audio.currentTime || 0;
    const ly = state.lyrics;
    let lyBody = '';
    if (ly.open) {
      if (ly.loading) lyBody = '<div class="notice"><span class="spinner"></span> Загружаем текст…</div>';
      else if (ly.error) lyBody = `<div class="notice">${esc(ly.error)}</div>`;
      else if (ly.data) lyBody = `<div class="sheet-lyrics" id="lyricsBox">${esc(lyricsText() || 'Текст не найден')}</div>`;
    }
    sheet.hidden = false;
    sheet.innerHTML = `
      <div class="sheet-head">
        <button class="icon-btn" data-action="close-sheet" aria-label="Закрыть">${ICON.down}</button>
        <span class="sheet-kicker">Сейчас играет</span>
        <button class="icon-btn ${liked ? 'on' : ''}" data-action="like-current" aria-label="Мне нравится">${ICON.heart}</button>
      </div>
      <div class="sheet-body">
        <div class="sheet-cover">${coverHtml(t)}</div>
        <div class="sheet-meta">
          <h2 class="sheet-title">${esc(t.title)}</h2>
          <div class="sheet-artist">${esc(t.artist)}</div>
        </div>
        <div class="sheet-seek">
          <input id="seekRange" class="seek-range" type="range" min="0" max="${Math.max(1, Math.floor(dur))}" value="${Math.floor(cur)}" step="1" aria-label="Позиция" style="--pct:${seekPctOf(cur, dur).toFixed(2)}%" />
          <div class="seek-times"><span id="seekCur">${fmtDur(cur)}</span><span id="seekDur">${fmtDur(dur)}</span></div>
        </div>
        <div class="sheet-controls">
          <button class="icon-btn" data-action="prev" aria-label="Предыдущий">${ICON.prev}</button>
          <button class="ctrl-main" data-action="toggle-play" aria-label="Играть/Пауза">${state.loadingTrack ? '<span class="spinner"></span>' : state.playing ? ICON.pause : ICON.play}</button>
          <button class="icon-btn" data-action="next" aria-label="Следующий">${ICON.next}</button>
        </div>
        <div class="sheet-extra">
          <button class="chip ${ly.open ? 'active' : ''}" data-action="toggle-lyrics">${ly.open ? 'Скрыть текст' : 'Текст песни'}</button>
          <span class="sheet-source">${esc(sourceName(t.source))}</span>
        </div>
        ${lyBody}
      </div>`;
  }

  /* ---------------- Hero canvas (медленная анимация «Моей волны») ---------------- */
  let heroRaf = 0;
  let heroResize = null;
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
      const playing = Boolean(state.playing);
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
  function waveQuery() {
    const list = WAVE_TAGS[state.waveMood] || WAVE_TAGS.auto;
    let q = list[Math.floor(Math.random() * list.length)];
    if (state.waveLang === 'ru') q += ' русская';
    else if (state.waveLang === 'en') q += ' english';
    else if (state.waveLang === 'instr') q += ' instrumental';
    return q;
  }
  async function startWave(fromHome) {
    if (state.waveLoading) return;
    state.waveLoading = true;
    if (state.tab === 'wave') renderTabContent();
    try {
      const res = await apiGet('/m/api/wave?query=' + encodeURIComponent(waveQuery()) + (state.token ? '&token=' + encodeURIComponent(state.token) : ''));
      state.wave = res;
      state.waveLoading = false;
      if (state.tab === 'wave') renderTabContent();
      if (res && res.tracks && res.tracks.length) {
        await playQueue(res.tracks, 0);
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
      if (r && (r.ok || r.instrumental)) state.lyrics.data = r;
      else state.lyrics.error = (r && r.error) || 'Текст не найден';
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
    const state = sp.get('state') || '';
    const code = sp.get('code') || '';
    const err = sp.get('error') || '';
    try {
      history.replaceState({}, '', location.pathname);
    } catch {}
    if (!state || (!code && !err)) return false;
    state.profileBusy = true;
    state.profileError = '';
    googleBusy = false;
    render();
    try {
      const cb = native
        ? `${scheme}:/oauth2redirect?vexproto=vexbeat&vexscheme=${encodeURIComponent(scheme)}&state=${encodeURIComponent(state)}${err ? '&error=' + encodeURIComponent(err) : '&code=' + encodeURIComponent(code)}`
        : `https://localhost/oauth2redirect?vexproto=cap&state=${encodeURIComponent(state)}${err ? '&error=' + encodeURIComponent(err) : '&code=' + encodeURIComponent(code)}`;
      const res = await apiPost('/m/api/google/callback', { callback: cb, scheme, state, code, error: err });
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

  window.addEventListener('appUrlOpen', (e) => {
    try {
      const url = new URL(e.url);
      const h = new URLSearchParams(url.hash && url.hash.length > 1 ? url.hash.slice(1) : '');
      const p = url.searchParams;
      if (!p.get('code') && !p.get('error') && (h.get('code') || h.get('error'))) {
        h.forEach((v, k) => p.append(k, v));
      }
      finishGoogleCallback(p);
    } catch {}
  });

  /* ---------------- Events ---------------- */
  async function handleAction(action, el, e) {
    switch (action) {
      case 'tab': {
        const tab = el.dataset.tab || 'home';
        state.tab = tab;
        if (tab !== 'library') state.playlistId = null;
        render();
        const main = $('#main');
        if (main && window.scrollY > 0) window.scrollTo(0, 0);
        if (tab === 'search') setTimeout(() => { const i = $('#searchInput'); if (i && !state.q) i.focus(); }, 50);
        return;
      }
      case 'start-wave':
        await startWave(true);
        return;
      case 'play': {
        const list = listByName(el.dataset.list || '');
        const idx = Number(el.dataset.idx);
        if (list && list[idx]) await playQueue(list, idx);
        return;
      }
      case 'toggle-play':
        togglePlay();
        return;
      case 'next':
        nextTrack();
        return;
      case 'prev':
        prevTrack();
        return;
      case 'like':
        e.stopPropagation();
        toggleLike(el.dataset.id);
        return;
      case 'like-current':
        if (state.current) toggleLike(state.current.id);
        return;
      case 'add-to-playlist': {
        const t = findTrackById(el.dataset.id);
        if (t) openAddToPlaylist(t);
        return;
      }
      case 'open-sheet':
        state.sheet = true;
        renderSheet();
        return;
      case 'close-sheet':
        state.sheet = false;
        renderSheet();
        return;
      case 'clear-search':
        state.q = '';
        state.search = null;
        renderTabContent();
        setTimeout(() => { const i = $('#searchInput'); if (i) i.focus(); }, 30);
        return;
      case 'search-query':
        state.q = el.dataset.query || '';
        doSearch(state.q, true);
        return;
      case 'wave-mood':
        state.waveMood = el.dataset.mood || 'auto';
        renderTabContent();
        return;
      case 'open-wave-settings':
        state.tab = 'wave';
        render();
        return;
      case 'open-plus':
        renderPlusModal();
        return;
      case 'open-settings':
        state.tab = 'settings';
        if (state.playlistId) state.playlistId = null;
        render();
        if (window.scrollY > 0) window.scrollTo(0, 0);
        return;
      case 'wave-start':
        await startWave(false);
        return;
      case 'lib-tab':
        state.libraryTab = el.dataset.tab || 'liked';
        renderTabContent();
        return;
      case 'open-playlist':
        state.playlistId = el.dataset.id || null;
        state.libraryTab = 'playlists';
        renderTabContent();
        return;
      case 'close-playlist':
        state.playlistId = null;
        renderTabContent();
        return;
      case 'play-playlist': {
        const p = state.library.playlists.find((x) => x.id === el.dataset.id);
        if (p && p.tracks.length) await playQueue(p.tracks, 0);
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
          state.libraryTab = 'playlists';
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
      case 'close-modal':
        closeModal();
        return;
      case 'profile-mode':
        state.profileMode = state.profileMode === 'register' ? 'login' : 'register';
        state.profileError = '';
        renderTabContent();
        return;
      case 'google-login':
        await googleLoginMobile();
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
        loadHome();
        render();
        return;
      }
      case 'google-cancel':
        await cancelGoogleMobile();
        return;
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
      case 'open-telegram':
        window.open('https://t.me/vexbeeaat', '_blank', 'noopener');
        return;
      case 'toggle-lyrics': {
        const ly = state.lyrics;
        ly.open = !ly.open;
        if (ly.open) loadLyrics();
        else renderSheet();
        return;
      }
      default:
        return;
    }
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) {
      if (state.sheet && e.target.closest('#sheet') === null && false) return;
      return;
    }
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
      paintSeek(t, seekPctOf(t.value, dur));
      const c = $('#seekCur');
      if (c) c.textContent = fmtDur(Number(t.value) || 0);
    }
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (!t || !t.id) return;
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
      paintSeek(t, seekPctOf(v, audio.duration));
      const c = $('#seekCur');
      if (c) c.textContent = fmtDur(v);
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
      document.body.classList.add('island-demo');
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
      <p class="muted" style="margin:0 0 12px">Введи IP компьютера, где запущен VexBeat, или домен сервера. Порт по умолчанию — 5197.</p>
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
    renderTabs();
    render();
    loadInfo();
    loadHome();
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
    if (state.token) restoreSession();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
