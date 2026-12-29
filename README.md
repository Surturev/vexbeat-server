# VexBeat hosted server (Render)

Single Node process that serves the mobile web app (`/`), the API (`/m/api/*`) and the
music providers (SoundCloud/Oanor, Jamendo, Zade, Audius, lyrics). No Electron, no desktop PC
needed — Android/iOS apps and the browser talk to this URL.

## Deploy on Render

1. Push the repo (or upload `server/` as a standalone repo) to GitHub.
2. Render → New → Blueprint → pick the repo (uses `server/render.yaml`) **or** Web Service:
   - Runtime: Node
   - Build: `npm install --omit=dev`
   - Start: `npm start`
   - Health check: `/m/api/info`
3. Env vars:
   - `VEXBEAT_CLOUD_DB_URL` — Postgres URL (default: the VexBeat cloud DB in `cloud.js`).
   - `VEXBEAT_GOOGLE_OAUTH` or `VEXBEAT_CLIENT_ID` + `VEXBEAT_GOOGLE_ANDROID_REDIRECT`
     (e.g. `https://<host>/google/callback`) — for "Войти через Google".
     In Google Cloud Console add that URL to *Authorized redirect URIs* of the OAuth client.
4. Open `https://<host>/m/api/info` → `{"ok":true,...}`.
5. Build the APK with `VITE`/default server URL: in `mobile/mobile.js` the app uses
   `LS.get('vb_m_server')`; set the default via `DEFAULT_SERVER` (see `mobile.js`) or enter
   `https://<host>` once on the phone.

## Local run

```
npm install
node server.js          # http://localhost:5197
```
