# QueueLess v0.2 — MongoDB integration setup

## 0. What is provided
This is the integrated backend, not a frontend. The repository implementation is complete for the four-category prototype. Atlas has NOT been contacted from the build environment. The original DB ZIP contains source code and demo fixture definitions, not a live database dump. The new code is tested locally, including a Mongo-driver fake; actual Atlas transaction/index verification must be performed on your PC. The source is never overwritten by the migration.

## 1. Prepare Atlas and Node
1. Install Node.js 22 (20+ minimum). Extract the ZIP and open `QueueLess_Backend/server` in VS Code.
2. Ask your friend to confirm the source database name (the original README suggests `queueless`), the cluster hostname, and to create a dedicated database user. For migration it needs read access to source and readWrite access to the new target, including collection/index creation. Atlas replica-set transactions are required. You may use different source and target connection credentials using `LEGACY_MONGODB_URI`.
3. In Atlas Network Access, add YOUR current public IP (or your team's approved IP). Do not open all IPs unnecessarily. Database credentials are not the Atlas web account password. Get Connect > Drivers > Node.js URI. URL-encode any special characters in the database password. Never share passwords in chat or commit them to Git.
4. From `server`, run `npm install`. This installs the required MongoDB driver and optional Express, Socket.IO, qrcode. Confirm with `node -e "import('mongodb').then(()=>console.log('Mongo driver OK'))"`.
5. Copy `.env.example` to `.env` (PowerShell `Copy-Item .env.example .env`; CMD `copy .env.example .env`). Replace URI and JWT secret; keep `STORAGE_MODE=mongodb`. Generate a random secret using `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. Paste the result after `JWT_SECRET=`. Keep `LEGACY_MONGODB_DB=queueless` only if that is the actual source name; choose a NEW `MONGODB_DB=queueless_v02` (or a new name). Never use your old DB as the target. Keep `DEMO_MODE=false`.

## 2. Choose one data path
### A. Existing Atlas data (recommended if your friend's database is already seeded)
Stop the old app/seed script before migrating so the source stays stable. Take an Atlas backup or export first. Do not run the original seed: it uses unrestricted `deleteMany`.

```
npm run db:inspect
npm run db:migrate
```
These read the source database and print counts, missing template services, warnings and validation errors without writing. Review the output. A migration with unsupported extra collections, invalid references, duplicate assignments, or unsupported appointment records is intentionally blocked for manual review.

If source data is real or you are unsure:
```
npm run db:migrate -- --apply
```
This preserves supported records and reports missing service coverage; it does NOT invent real doctors, tables or counters. Add real services/resources through admin APIs.

If your friend confirms the source contains ONLY the synthetic demo seed and there are no existing users, you can fill out the four templates and create the known demo accounts. In `.env` set `ALLOW_MONGO_DEMO=true` and choose a disposable demo target, then:
```
npm run db:migrate -- --apply --complete-demo --demo-accounts
```
This preserves the 4 demo establishments and 8 source tokens, adds missing template services/resources and generates accounts. Do not use this option with real operational data. If users already exist omit `--demo-accounts`. Do not apply both alternatives to the same target; a second import is blocked.

### B. Import your friend's ZIP fixtures without touching the old Atlas database
If your friend has not yet seeded the source, this option uses a normalized offline fixture recreated from the supplied seed.js, including schema defaults. It rebases demo timestamps to the current time. Select a new target DB, set `ALLOW_MONGO_DEMO=true` for demo accounts, then:
```
npm run db:import-fixtures
npm run db:import-fixtures -- --apply --demo-accounts
```
The first command is a preview and requires no Mongo URI. The second uses the target URI. Augmentation is demo-only. There is no source access or destructive deletion.

### C. Fresh demo / no source import
For a separate, disposable, new Mongo target, set `DEMO_MODE=true` and `ALLOW_MONGO_DEMO=true`, then `npm start`. This seeds the original v0.1 demo catalog only when no users/organizations exist. It is not an import of the friend's seed. Do not deploy demo accounts. `npm run demo` always uses LOCAL JSON, not MongoDB.

## 3. Verify and launch
```
npm run db:verify
npm start
```
Verify `errors: []`, `indexErrors: []`, `schemaErrors: []` and expected collection counts. Open `http://127.0.0.1:5000/api/health`. Expected `data.storage` is `mongodb` and `data.version` is `0.2.0`. Open `/api/organizations` and `/api/categories`. Real Mongo access is attempted; if connection fails the backend does not silently use JSON.

If you imported original synthetic data, source hours are preserved (Bank 09:30–16:30, Restaurant 11:00–23:00, Hospital 08:00–21:00, General 10:00–18:00 IST). Outside hours discovery may work but joining is rejected. For an isolated demo, change hours using authorized PATCH /api/admin/queues/:id (e.g. 00:00 to 23:59, bookingCutoffMinutes:0) or test during hours. Never change real operating hours simply to bypass a restriction.

If demo accounts were requested: password `QueueLessDemo123!`; `super@queueless.test`, `customer@queueless.test`, `general.admin@queueless.test`, `general.staff@queueless.test`, and the same patterns for hospital, restaurant, bank. Staff can view imported tokens; old tokens with no tracking credential are staff-only until authorized staff issue a new private credential. Newly generated tokens have secure tracking automatically. Some original tokens are deliberately in service; complete them through the dashboard to free occupied resources.

If importing real data without demo accounts, configure `SUPER_ADMIN_EMAIL` and `SUPER_ADMIN_PASSWORD` locally before first startup if no active super admin exists. Use login then POST `/api/admin/organizations/:id/admins` to assign org admins to existing imported orgs. Org admins create scoped staff using POST `/api/admin/staff`. Source users with non-scrypt hashes are deliberately disabled; to restore after verifying identity, temporarily set RESET_USER_EMAIL and RESET_USER_PASSWORD and run `npm run db:reset-password -- --apply`. The command revokes prior sessions and retains legacy inactivity unless explicitly passed `--activate`. Remove password variables afterwards. Existing raw/unknown guest credentials are not trusted; issue new tracking access via authorized endpoint.

## 4. Actual Atlas tests (do not skip before frontend integration)
`npm test` runs local tests (including fake Mongo adapter). To run the original 11 API tests against real MongoDB, set these variables in `.env`:
```
ALLOW_MONGO_SMOKE=true
SMOKE_MONGODB_DB=queueless_smoke_test1
```
Run `npm run db:smoke`. This uses a separate NEW empty database, creates demo accounts/records, and leaves it for inspection. It will not drop or erase a database; use another unique smoke DB name for the next run. Do not use the source or integrated DB. Atlas needs permission to create this test database. Remove the smoke flag afterwards. Run `npm run db:verify` again on your actual integrated target, exercise a complete token lifecycle, stop/restart the backend and confirm the token and history persist. The original source remains intact.

## 5. Frontend and ML
Give frontend teammate `API.md` and the Postman collection. `VITE_API_URL=http://127.0.0.1:5000/api`, `VITE_SOCKET_URL=http://127.0.0.1:5000`. Adjust CLIENT_ORIGIN and CLIENT_URL if frontend uses another port. Use opaque string IDs from discovery. No Mongo URI in frontend. QR joining route `/join/:queueId` belongs to frontend. Follow README for Python FastAPI model service on port 8001; fallback works even without it.

## Troubleshooting
- `Authentication failed`: Atlas database user, password encoding, database access and correct URI; do not post URI publicly.
- `Server selection timed out`: Atlas network allowlist, cluster running, DNS/network access. Ensure your IP is permitted.
- `MongoDB driver unavailable`: run `npm install` in server and check driver import.
- `Target database contains existing records without a ... marker`: choose a new target. Do not erase or edit the source to bypass the safety check.
- `Source and target ... differ`: change MONGODB_DB, not LEGACY_MONGODB_DB.
- `Transaction numbers are only allowed on a replica set member or mongos`: use Atlas or replica set, not standalone local MongoDB.
- `Duplicate / missing / cross-scope reference`: review reported IDs in a copy of the source with your teammate. Do not blindly delete records. Unknown/nonempty collection means manual migration needed.
- `Queue not accepting bookings`: review branch hours, queue status, capacity and resource availability.
- Port 5000 in use: stop old Node server or change PORT and frontend API base.
- If a command fails, send sanitized error output and counts (not `.env`, URIs with credentials or patient records).

## Scope and production limitations
The source DB migration is not a two-way sync; stop old writers before cutover. The adapter caches an entire normalized snapshot initially and reloads on revision mismatch, then writes only changed documents in an atomic transaction. This is for a small prototype, not a high-volume horizontally scaled service. Only one application instance should operate the target; do not directly edit target documents. ML uses synthetic data and is not clinically validated. Frontend integration, actual live Mongo tests, production security, real-data calibration, advanced scheduling and remaining categories are pending.
