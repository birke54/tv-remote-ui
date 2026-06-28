# tv-remote-ui

An installable (PWA) iPhone front-end for the
[`device-gateway`](../device-gateway) TV remote API. Add it to your home
screen and it launches fullscreen, like a native remote.

It is a thin client over the gateway's REST API: list discovered TVs, connect
to one, send remote keys, and launch apps. Only the keys a TV actually reports
as supported are shown.

## Stack

- Vite + React + TypeScript
- `vite-plugin-pwa` (manifest + service worker for "Add to Home Screen")
- Plain CSS, dark theme, touch-sized controls

## How it talks to the gateway

The app calls the API at a base path (`VITE_API_BASE`, default `/api`). Because
the gateway runs as **plain HTTP on a LAN IP**, two browser rules matter:

- **CORS** — blocked if the page's origin differs from the gateway's, unless
  the gateway sends CORS headers.
- **Mixed content** — an `https://` page (e.g. a public host) may not call an
  `http://` LAN backend.

Both are avoided by serving the app **same-origin** with the API:

- **Dev:** Vite's dev server proxies `/api` to the gateway.
- **Prod:** an nginx container serves the build and proxies `/api` to the
  gateway (see [Deploy](#deploy)).

## Develop

```bash
npm install
cp .env.example .env.local   # set VITE_PROXY_TARGET to your gateway
npm run dev                  # http://localhost:5173 (and your LAN IP)
```

`VITE_PROXY_TARGET` is where the dev server forwards `/api`. Point it at the
NAS running device-gateway (e.g. `http://192.168.1.50:8080`), or
`http://localhost:8080` if you run `./gradlew bootRun` on this machine.

To try it on your iPhone during development, open `http://<this-machine-ip>:5173`
in Safari (the dev server binds on the LAN via `host: true`).

## Build

```bash
npm run build     # outputs static files to dist/
npm run preview   # serve dist/ locally to sanity-check
```

## Deploy

The included `Dockerfile` builds the bundle and serves it with nginx, proxying
`/api` to your gateway. Set `GATEWAY_URL` to your device-gateway address.

```bash
# edit GATEWAY_URL in docker-compose.yml first
docker compose up -d --build
```

On Unraid, run it as another container and set `GATEWAY_URL` to the NAS IP and
the gateway's port (default 8080). The UI is then served on the host port you
map (compose maps `8081:80`).

## Install on the iPhone

1. Open the deployed URL (e.g. `http://<nas-ip>:8081`) in **Safari**.
2. Tap **Share** → **Add to Home Screen**.
3. Launch from the new icon — it opens fullscreen, no Safari chrome.

## API used

From the gateway's `ApiController` (base path `/api`):

| Method | Path | Purpose |
|---|---|---|
| GET  | `/v1/remote/tvdevices` | List discovered TVs |
| POST | `/v1/remote/connect/{host}` | Set the active TV |
| GET  | `/v1/remote/{host}/supportedkeys` | Keys the TV supports |
| POST | `/v1/remote/{host}/presskey/{key}` | Send a key |
| GET  | `/v1/remote/{host}/apps` | List apps |
| POST | `/v1/remote/{host}/apps/{app}/open` | Launch an app |

> The gateway tracks a **single active TV** at a time, so one phone at a time
> should drive it.
