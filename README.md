# Quepid — integrated full-stack application

Quepid is the public-facing name of the QueueLess project. The integrated React frontend uses the existing Node.js queue engine, MongoDB Atlas adapter, and Python/FastAPI prediction service. Internal package names, database names, account addresses and legacy migration scripts remain unchanged.

**Updated frontend design (revision 2):** the latest Quepid frontend prototype's visual changes have been merged into the existing live frontend. The server and ML service are unchanged byte-for-byte from the supplied full-stack ZIP. All 23 backend/API-contract tests passed again; 53 frontend modules passed syntax, transpilation and local import/export checks. Installing frontend npm packages did not complete in the integration environment; run the Vite build and browser walkthrough on your PC. No new database migration is required.

## First-time setup on your existing Windows PC

1. Extract the archive into a **new** directory. Keep your previous working backend directory as a backup.
2. Copy your existing working `server/.env` into the new `Quepid/server/.env` locally. This archive deliberately contains no secrets, installed packages or Python virtual environments. Do not share your `.env` file or credentials. If the credentials were shared with others, rotate the Atlas database password (update the URI) and JWT signing secret (existing sessions will be invalidated).
3. Confirm these values in that file. Keep your existing private `MONGODB_URI` and `JWT_SECRET` values. Do **not** run seed, import or migration again.

```dotenv
PORT=5000
HOST=127.0.0.1
STORAGE_MODE=mongodb
MONGODB_DB=queueless_v02
LEGACY_MONGODB_DB=queueless
CLIENT_URL=http://localhost:5173
CLIENT_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
ML_SERVICE_URL=http://127.0.0.1:8001
DEMO_MODE=false
ALLOW_MONGO_DEMO=false
ALLOW_MONGO_SMOKE=false
```

### Terminal 1: Node backend
From the new `Quepid` directory:

```powershell
cd server
npm ci
npm test
npm run db:verify
npm run dev
```

If verification reports errors, stop and investigate; do not overwrite or reseed your database. Health: http://127.0.0.1:5000/api/health (storage should be `mongodb`). Node 22 recommended.

### Terminal 2: Python prediction service
Open a new terminal in the new `Quepid` directory:

```powershell
cd ml-service
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn src.main:app --host 127.0.0.1 --port 8001
```

Health: http://127.0.0.1:8001/health. Expect `modelLoaded: true`, `selected: random_forest`, `data: synthetic`. The trained artifact is included. Do not retrain. The service has a deterministic fallback if ML is unavailable. Synthetic model evaluation is not proof of real-world accuracy.

### Terminal 3: React frontend
Open a new terminal in the new `Quepid` directory:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run build
npm run dev
```

Open **http://localhost:5173**. The frontend uses `VITE_API_URL=http://127.0.0.1:5000/api` and `VITE_SOCKET_URL=http://127.0.0.1:5000`. The first npm install creates a frontend lockfile (no lockfile was supplied or could be generated offline). Keep all three terminals running.

## Existing demo accounts
These are the accounts seeded during your previous migration, not new accounts created by this release. If unchanged, the demo password is `QueueLessDemo123!`. Never use these accounts on an internet-facing deployment.

| Role | Email |
|---|---|
| Customer | customer@queueless.test |
| Super admin | super@queueless.test |
| General staff/admin | general.staff@queueless.test / general.admin@queueless.test |
| Hospital staff/admin | hospital.staff@queueless.test / hospital.admin@queueless.test |
| Restaurant staff/admin | restaurant.staff@queueless.test / restaurant.admin@queueless.test |
| Bank staff/admin | bank.staff@queueless.test / bank.admin@queueless.test |

The server decides the actual role from the authenticated account. To test more than one role at a time, use separate browser profiles or independent private windows. Guest token credentials stay in tab session storage; copy the ID and credential privately for recovery in another tab/device. The public token number is not a tracking credential.

## Acceptance walkthrough

See `docs/INTEGRATION_REPORT.md` for the feature matrix, detailed tests, remaining limitations and browser checklist. Use a general queue during opening hours. Staff can pause/resume and change resource availability, but cannot bypass operating hours/capacity or service authorization. Demo data uses real branch opening hours in Asia/Kolkata. QR codes encode `CLIENT_URL`; localhost QR links work only on the same PC. For a phone demonstration, configure a reachable LAN/deployed host and matching backend CORS, frontend API/socket URLs, and firewall first. Do not expose demo accounts or unencrypted private credentials publicly.

## Layout

- `frontend/`: React/Vite, original Quepid visual design with live API integration.
- `server/`: original queue engine, authentication, MongoDB adapter and migration tools, extended UI-facing APIs.
- `ml-service/`: existing prediction model and data, unchanged.
- `docs/`: API, database handoff, existing specification, backlog, integration report and test evidence.

The original database `queueless` remains the legacy source. Your current application uses `queueless_v02`. Reserved features such as multi-stage visits and new categories remain backlog, not implemented by UI integration.
