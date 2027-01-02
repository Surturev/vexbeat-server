'use strict';

const crypto = require('crypto');
const { Pool } = require('pg');

const CLOUD_DB_URL = process.env.VEXBEAT_CLOUD_DB_URL || process.env.DATABASE_URL || '';
if (!CLOUD_DB_URL) {
  console.warn('[VexBeat] VEXBEAT_CLOUD_DB_URL is not set — cloud features disabled');
}

let pool = null;
let schemaPromise = null;

function getPool() {
  if (pool) return pool;
  pool = new Pool({
    connectionString: CLOUD_DB_URL,
    ssl: { rejectUnauthorized: false },
    max: 4,
    idleTimeoutMillis: 15000,
    connectionTimeoutMillis: 10000,
  });
  pool.on('error', () => {});
  return pool;
}

async function query(text, params) {
  const p = getPool();
  return p.query(text, params);
}

async function ensureSchema() {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await query(`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          name TEXT NOT NULL,
          salt TEXT NOT NULL DEFAULT '',
          pass_hash TEXT NOT NULL DEFAULT '',
          plan TEXT NOT NULL DEFAULT 'free',
          plus_plan TEXT,
          plus_until BIGINT,
          trial_used BOOLEAN NOT NULL DEFAULT FALSE,
          genres JSONB NOT NULL DEFAULT '[]'::jsonb,
          bio TEXT NOT NULL DEFAULT '',
          onboarding_complete BOOLEAN NOT NULL DEFAULT FALSE,
          is_admin BOOLEAN NOT NULL DEFAULT FALSE,
          banned BOOLEAN NOT NULL DEFAULT FALSE,
          ban_reason TEXT NOT NULL DEFAULT '',
          created_at BIGINT NOT NULL,
          updated_at BIGINT NOT NULL
        )
      `);
      await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS is_admin BOOLEAN NOT NULL DEFAULT FALSE`);
      await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS banned BOOLEAN NOT NULL DEFAULT FALSE`);
      await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS ban_reason TEXT NOT NULL DEFAULT ''`);
      await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS google_sub TEXT`);
      await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar TEXT NOT NULL DEFAULT ''`);
      await query(`CREATE UNIQUE INDEX IF NOT EXISTS users_google_sub_idx ON users (google_sub) WHERE google_sub IS NOT NULL`);
      await query(`
        CREATE TABLE IF NOT EXISTS user_data (
          user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
          library JSONB NOT NULL DEFAULT '{}'::jsonb,
          prefs JSONB NOT NULL DEFAULT '{}'::jsonb,
          updated_at BIGINT NOT NULL
        )
      `);
      await query(`
        CREATE TABLE IF NOT EXISTS app_settings (
          key TEXT PRIMARY KEY,
          value JSONB NOT NULL,
          updated_at BIGINT NOT NULL
        )
      `);
      await query(`
        CREATE TABLE IF NOT EXISTS chat_messages (
          id BIGSERIAL PRIMARY KEY,
          user_id TEXT NOT NULL DEFAULT '',
          name TEXT NOT NULL DEFAULT 'Гость',
          avatar TEXT NOT NULL DEFAULT '',
          text TEXT NOT NULL DEFAULT '',
          created_at BIGINT NOT NULL
        )
      `);
      await query(`CREATE INDEX IF NOT EXISTS chat_messages_created_idx ON chat_messages (created_at DESC)`);
    })().catch((e) => {
      schemaPromise = null;
      throw e;
    });
  }
  return schemaPromise;
}

function hashPassword(password, saltHex) {
  const salt = Buffer.from(String(saltHex), 'hex');
  return crypto.scryptSync(String(password), salt, 64).toString('hex');
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function validEmail(email) {
  return /^[^\s@]{1,64}@[^\s@]{1,180}\.[^\s@]{2,12}$/.test(normalizeEmail(email));
}

function rowToUser(r) {
  if (!r) return null;
  let genres = r.genres;
  if (typeof genres === 'string') {
    try { genres = JSON.parse(genres); } catch { genres = []; }
  }
  return {
    id: r.id,
    name: r.name,
    email: r.email,
    salt: r.salt || '',
    passHash: r.pass_hash || '',
    plan: r.plan || 'free',
    plusPlan: r.plus_plan || null,
    plusUntil: r.plus_until != null ? Number(r.plus_until) : null,
    trialUsed: Boolean(r.trial_used),
    genres: Array.isArray(genres) ? genres : [],
    bio: r.bio || '',
    avatar: r.avatar || '',
    googleSub: r.google_sub || '',
    onboardingComplete: Boolean(r.onboarding_complete),
    isAdmin: Boolean(r.is_admin),
    banned: Boolean(r.banned),
    banReason: r.ban_reason || '',
    createdAt: r.created_at != null ? Number(r.created_at) : Date.now(),
    cloud: true,
  };
}

async function register({ name, email, password }) {
  await ensureSchema();
  const normEmail = normalizeEmail(email);
  const pass = String(password || '');
  const nick = String(name || '').trim().slice(0, 40) || 'Слушатель';
  if (!validEmail(normEmail)) return { ok: false, error: 'Введите корректный email.' };
  if (pass.length < 6) return { ok: false, error: 'Пароль должен быть не короче 6 символов.' };
  const existing = await query('SELECT id FROM users WHERE email = $1', [normEmail]);
  if (existing.rows.length) return { ok: false, error: 'Аккаунт с таким email уже существует. Войдите.' };
  const salt = crypto.randomBytes(16).toString('hex');
  const id = `u-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;
  const now = Date.now();
  const ins = await query(
    `INSERT INTO users (id, email, name, salt, pass_hash, plan, genres, bio, onboarding_complete, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, 'free', '[]'::jsonb, '', FALSE, $6, $7)
     RETURNING *`,
    [id, normEmail, nick, salt, hashPassword(pass, salt), now, now]
  );
  return { ok: true, user: rowToUser(ins.rows[0]) };
}

async function login({ email, password }) {
  await ensureSchema();
  const normEmail = normalizeEmail(email);
  const pass = String(password || '');
  if (!normEmail || !pass) return { ok: false, error: 'Введите email и пароль.' };
  const res = await query('SELECT * FROM users WHERE email = $1', [normEmail]);
  const row = res.rows[0];
  if (!row) return { ok: false, error: 'Аккаунт не найден. Зарегистрируйтесь.', notFound: true };
  if (row.pass_hash && row.salt && hashPassword(pass, row.salt) !== row.pass_hash) {
    return { ok: false, error: 'Неверный пароль.', wrongPassword: true };
  }
  return { ok: true, user: rowToUser(row) };
}

async function findByGoogle(googleSub) {
  if (!googleSub) return null;
  await ensureSchema();
  const res = await query('SELECT * FROM users WHERE google_sub = $1 LIMIT 1', [String(googleSub)]);
  return rowToUser(res.rows[0]);
}

async function findByEmail(email) {
  const norm = normalizeEmail(email);
  if (!norm) return null;
  await ensureSchema();
  const res = await query('SELECT * FROM users WHERE lower(email) = $1 LIMIT 1', [norm]);
  return rowToUser(res.rows[0]);
}

async function loginWithGoogle({ sub, email, name, picture }) {
  await ensureSchema();
  const normEmail = normalizeEmail(email);
  if (!sub || !normEmail) return { ok: false, error: 'Google не передал email аккаунта.' };
  const nick = String(name || '').trim().slice(0, 40) || normEmail.split('@')[0].slice(0, 40) || 'Слушатель';
  const avatar = /^https:\/\//i.test(String(picture || '')) ? String(picture).slice(0, 500) : '';
  let row = (await query('SELECT * FROM users WHERE google_sub = $1 LIMIT 1', [String(sub)])).rows[0];
  if (!row) {
    row = (await query('SELECT * FROM users WHERE lower(email) = $1 LIMIT 1', [normEmail])).rows[0];
    if (row) {
      row = (await query('UPDATE users SET google_sub = $1, avatar = CASE WHEN avatar = \'\' THEN $2 ELSE avatar END, updated_at = $3 WHERE id = $4 RETURNING *', [String(sub), avatar, Date.now(), row.id])).rows[0];
    }
  }
  if (!row) {
    const id = `u-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;
    const now = Date.now();
    row = (
      await query(
        `INSERT INTO users (id, email, name, salt, pass_hash, plan, genres, bio, avatar, google_sub, onboarding_complete, created_at, updated_at)
         VALUES ($1, $2, $3, '', '', 'free', '[]'::jsonb, '', $4, $5, FALSE, $6, $7)
         RETURNING *`,
        [id, normEmail, nick, avatar, String(sub), now, now]
      )
    ).rows[0];
  }
  return { ok: true, user: rowToUser(row) };
}

const USER_COLUMNS = {
  name: 'name',
  email: 'email',
  bio: 'bio',
  avatar: 'avatar',
  genres: 'genres',
  plan: 'plan',
  plusPlan: 'plus_plan',
  plusUntil: 'plus_until',
  trialUsed: 'trial_used',
  onboardingComplete: 'onboarding_complete',
  isAdmin: 'is_admin',
  banned: 'banned',
  banReason: 'ban_reason',
};

async function updateUser(id, patch) {
  if (!id || !patch || typeof patch !== 'object') return null;
  await ensureSchema();
  const sets = [];
  const vals = [];
  let idx = 1;
  for (const key of Object.keys(patch)) {
    const col = USER_COLUMNS[key];
    if (!col) continue;
    let val = patch[key];
    if (key === 'genres') val = JSON.stringify(Array.isArray(val) ? val : []);
    sets.push(`${col} = $${idx++}`);
    vals.push(val);
  }
  if (!sets.length) return null;
  sets.push(`updated_at = $${idx++}`);
  vals.push(Date.now());
  vals.push(id);
  const res = await query(`UPDATE users SET ${sets.join(', ')} WHERE id = $${vals.length} RETURNING *`, vals);
  return rowToUser(res.rows[0]);
}

async function getUser(id) {
  if (!id) return null;
  await ensureSchema();
  const res = await query('SELECT * FROM users WHERE id = $1', [id]);
  return rowToUser(res.rows[0]);
}

async function saveUserData(userId, library, prefs) {
  if (!userId) return false;
  await ensureSchema();
  const lib = library && typeof library === 'object' ? library : {};
  const p = prefs && typeof prefs === 'object' ? prefs : {};
  await query(
    `INSERT INTO user_data (user_id, library, prefs, updated_at)
     VALUES ($1, $2::jsonb, $3::jsonb, $4)
     ON CONFLICT (user_id) DO UPDATE SET library = EXCLUDED.library, prefs = EXCLUDED.prefs, updated_at = EXCLUDED.updated_at`,
    [userId, JSON.stringify(lib), JSON.stringify(p), Date.now()]
  );
  return true;
}

async function loadUserData(userId) {
  if (!userId) return null;
  await ensureSchema();
  const res = await query('SELECT library, prefs, updated_at FROM user_data WHERE user_id = $1', [userId]);
  const row = res.rows[0];
  if (!row) return null;
  let lib = row.library;
  let prefs = row.prefs;
  if (typeof lib === 'string') { try { lib = JSON.parse(lib); } catch { lib = {}; } }
  if (typeof prefs === 'string') { try { prefs = JSON.parse(prefs); } catch { prefs = {}; } }
  return { library: lib || {}, prefs: prefs || {}, updatedAt: Number(row.updated_at) || 0 };
}

function adminPublicUser(u) {
  if (!u) return null;
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    plan: u.plan || 'free',
    plusPlan: u.plusPlan || null,
    plusUntil: u.plusUntil != null ? Number(u.plusUntil) : null,
    trialUsed: Boolean(u.trialUsed),
    isAdmin: Boolean(u.isAdmin),
    banned: Boolean(u.banned),
    banReason: u.banReason || '',
    onboardingComplete: Boolean(u.onboardingComplete),
    createdAt: Number(u.createdAt) || 0,
    cloud: true,
  };
}

async function listUsers(search) {
  await ensureSchema();
  const q = String(search || '').trim().slice(0, 80);
  let res;
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, '\\$&')}%`;
    res = await query(
      `SELECT * FROM users WHERE name ILIKE $1 OR email ILIKE $1 ORDER BY created_at DESC LIMIT 200`,
      [like]
    );
  } else {
    res = await query(`SELECT * FROM users ORDER BY created_at DESC LIMIT 200`);
  }
  return res.rows.map((r) => adminPublicUser(rowToUser(r)));
}

async function findUserByLogin(login) {
  await ensureSchema();
  const raw = String(login || '').trim().slice(0, 120);
  if (!raw) return null;
  const email = normalizeEmail(raw);
  let res = await query('SELECT * FROM users WHERE lower(email) = $1 LIMIT 1', [email]);
  if (!res.rows.length) {
    res = await query('SELECT * FROM users WHERE lower(name) = $1 ORDER BY created_at DESC LIMIT 1', [raw.toLowerCase()]);
  }
  return rowToUser(res.rows[0]);
}

async function health() {
  try {
    await ensureSchema();
    await query('SELECT 1');
    return { ok: true };
  } catch (e) {
    return { ok: false, error: String((e && e.message) || e).slice(0, 180) };
  }
}

async function getAppSetting(key) {
  await ensureSchema();
  const r = await query('SELECT value FROM app_settings WHERE key = $1', [String(key)]);
  return r.rows[0] ? r.rows[0].value : null;
}

async function setAppSetting(key, value) {
  await ensureSchema();
  await query(
    'INSERT INTO app_settings (key, value, updated_at) VALUES ($1, $2::jsonb, $3) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = EXCLUDED.updated_at',
    [String(key), JSON.stringify(value == null ? null : value), Date.now()]
  );
  return true;
}

async function chatListMessages(opts = {}) {
  await ensureSchema();
  const lim = Math.max(1, Math.min(120, Number(opts.limit) || 80));
  const after = Math.max(0, Number(opts.afterId) || 0);
  let res;
  if (after > 0) {
    res = await query(
      'SELECT id, user_id, name, avatar, text, created_at FROM chat_messages WHERE id > $1 ORDER BY id ASC LIMIT $2',
      [after, lim]
    );
  } else {
    res = await query(
      'SELECT * FROM (SELECT id, user_id, name, avatar, text, created_at FROM chat_messages ORDER BY id DESC LIMIT $1) t ORDER BY id ASC',
      [lim]
    );
  }
  return res.rows.map((r) => ({
    id: Number(r.id),
    userId: r.user_id || '',
    name: r.name || 'Гость',
    avatar: r.avatar || '',
    text: r.text || '',
    createdAt: Number(r.created_at) || 0,
  }));
}

async function chatAddMessage(msg = {}) {
  await ensureSchema();
  const text = String(msg.text || '').replace(/\r/g, '').trim().slice(0, 500);
  if (!text) return null;
  const name = String(msg.name || 'Гость').trim().slice(0, 40) || 'Гость';
  const avatar = /^https:\/\//i.test(String(msg.avatar || '')) ? String(msg.avatar).slice(0, 500) : '';
  const userId = String(msg.userId || '').slice(0, 80);
  const now = Date.now();
  const ins = await query(
    'INSERT INTO chat_messages (user_id, name, avatar, text, created_at) VALUES ($1, $2, $3, $4, $5) RETURNING id, user_id, name, avatar, text, created_at',
    [userId, name, avatar, text, now]
  );
  const r = ins.rows[0];
  return {
    id: Number(r.id),
    userId: r.user_id || '',
    name: r.name || name,
    avatar: r.avatar || '',
    text: r.text || text,
    createdAt: Number(r.created_at) || now,
  };
}

module.exports = {
  dbUrl: CLOUD_DB_URL,
  register, login, loginWithGoogle, findByGoogle, findByEmail, updateUser, getUser, saveUserData, loadUserData, health,
  listUsers, findUserByLogin, adminPublicUser,
  getAppSetting, setAppSetting,
  chatListMessages, chatAddMessage,
};
