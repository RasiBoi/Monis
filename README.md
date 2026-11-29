# Travel Sri Lanka (local site)

Static rebranded mirror served locally for development.

## Run

```bash
npm run dev
```

Open **http://localhost:3000/** (override with `PORT=8080 npm run dev`).

No extra `npm install` required — the app uses Node built-ins only.

## Project layout

| Path | Purpose |
|------|---------|
| `lesstaxi_clone/lesstaxi.com/` | Site files (HTML, assets, custom CSS/JS) |
| `scripts/dev-server.js` | Local static server |
| `scripts/postprocess.js` | Branding, theme, fork, UI trim after re-download |
| `scripts/tools/` | Optional re-mirror from the internet |

## Re-download from the web (optional)

```bash
npm run reclone
```

This clears and re-crawls the mirror, then runs `postprocess`.

## Deploy on Vercel

This repo includes `vercel.json` so Vercel serves **`lesstaxi_clone/lesstaxi.com`** (not the repo root).

1. Import the GitHub repo in Vercel.
2. **Framework preset:** Other (no framework).
3. Leave build/install empty (or use defaults — `vercel.json` overrides).
4. Deploy. Homepage should be `/` → `index.html`.

If you still see **404 NOT_FOUND**, open **Project → Settings → General** and confirm **Output Directory** is `lesstaxi_clone/lesstaxi.com` (not `.`).

## Notes

Booking, login, and live APIs do not work offline. Do not publish this copy as the official Less Taxi site.