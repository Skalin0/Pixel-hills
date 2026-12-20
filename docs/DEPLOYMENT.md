# Deployment

Pixel Hills is one Node process and one SQLite file. That is a good fit for a small study on a VPS. Render and Railway can run it too if the disk that holds the database survives a restart. An ephemeral disk will delete the study the next time the service redeploys.

Use Node.js 22. Generate a `JWT_SECRET` of at least 16 characters and choose the demo passwords on the host. The repository leaves both blank. Do not commit `.env`, `data/`, or `content/questions/answer-key.json`.

## Build and run

```bash
npm ci
npm run build
```

The API listens on `127.0.0.1` unless `HOST` is set. A public platform cannot reach loopback, so set `HOST=0.0.0.0` there. `PORT` defaults to 5195. Render and Railway set `PORT` themselves. Leave it unset on those hosts, or set it to the port they assign.

`NODE_ENV=production` marks the login cookie secure. The site then has to be served over HTTPS.

`TRUST_PROXY=1` when a proxy (Caddy, nginx, Render, Railway) sits in front. Leave it unset when browsers connect to Node directly. Unset means off, because a trusted `X-Forwarded-For` header would let a visitor choose the address the rate limits count.

`STUDY_JOIN_CODE` is the code students type on the consent page. In production the study stays closed until it is set. `TUTOR_CLASS_CODE` lets visitors who are not signed in use Gemini in the tutor; it must be at least 6 characters. Signed-in lab students and teachers do not need it.

`CLIENT_ORIGIN` is the list of page origins allowed to call the API with cookies, separated by commas. If Node also serves the pages (`SERVE_STATIC=1`), set this to the public origin, for example `https://study.example.com`.

`SERVE_STATIC=1` serves the built files in `dist/` from the same process and falls back to `index.html` for the client routes. `/api` is still the API. Run `npm run build` before starting. Leave `SERVE_STATIC` unset in development so Vite can keep its own server.

`DATABASE_PATH` defaults to `./data/pixel-hills.sqlite`. On a host with a mounted disk, point it at that disk, for example `/var/lib/pixel-hills/pixel-hills.sqlite`. The directory is created on startup. Migrations run on startup.

Start command:

```bash
NODE_ENV=production HOST=0.0.0.0 SERVE_STATIC=1 npm run dev:server
```

`dev:server` runs the TypeScript with `tsx`. There is no separate compiled server. `npm run seed` creates the development accounts. Do not run it for a real cohort.

## VPS

Install Node 22 and Caddy, or nginx. Two workable layouts:

**One process.** `SERVE_STATIC=1` and Caddy proxies every request to Node. The service worker, the pages, and `/api` share one origin.

**Two processes.** Caddy serves the `dist/` directory as files and proxies only `/api` to `127.0.0.1:5195`. Leave `HOST` unset so the API stays on loopback. Set `CLIENT_ORIGIN` to the public site origin.

A systemd unit should set `WorkingDirectory` to the project, load `EnvironmentFile` from a root-owned `.env`, and restart on failure. Open only ports 80 and 443 on the firewall.

## Render or Railway

Create a web service from this repository.

- Build command: `npm ci && npm run build`
- Start command: `NODE_ENV=production HOST=0.0.0.0 SERVE_STATIC=1 npm run dev:server`
- Set each variable named in `.env.example`. Generate `JWT_SECRET` and the demo passwords on the host. Do not set `PORT` if the platform provides it.
- Attach a persistent disk and set `DATABASE_PATH` to a file on that disk.

Without the disk, the next deploy starts from an empty database. Students would be able to register again and the old `P-0001` rows would be gone.

Confirm `GET /api/health` returns `{"ok":true}` and that a login cookie is stored. If the cookie is missing, the page is probably not on HTTPS or `CLIENT_ORIGIN` does not match the address in the browser.

## Backup of the SQLite database

The live file is in WAL mode. Copying only `pixel-hills.sqlite` while the server is running can miss the latest writes, which are in the `-wal` file. Use the SQLite backup command. It is safe to run while the API is up:

```bash
sqlite3 /var/lib/pixel-hills/pixel-hills.sqlite ".backup /var/backups/pixel-hills-$(date -u +%Y%m%dT%H%M%SZ).sqlite"
```

Put that in cron, daily at a quiet hour, and copy the resulting file off the machine. Keep the backups where the same people who can read the database can read them. They contain names, emails, and survey comments.

To restore, stop the API, move the current file and its `-wal` and `-shm` aside, copy the backup into place, and start the API again. Open the file and check `SELECT COUNT(*) FROM participants` before inviting anyone back.

A manual copy, if the server must be stopped, is `pixel-hills.sqlite` plus `pixel-hills.sqlite-wal` plus `pixel-hills.sqlite-shm`. Prefer `.backup`.

Test a restore once before the study starts. A backup that has never been opened is not yet a backup.
