# Quepid frontend

Integrated React + Vite frontend. See the root README for the three-service setup. There is no mock data engine or simulated role switching. The landing page includes explicitly illustrative product previews; operational screens use the Node API and MongoDB through the server only.

```powershell
Copy-Item .env.example .env
npm install
npm run build
npm run dev
```

Open http://localhost:5173. Use Node 22. `VITE_API_URL` includes `/api`; `VITE_SOCKET_URL` is the server origin. Never put an Atlas URI or JWT signing secret in a Vite variable. Socket.IO invalidates scoped queries and periodic polling provides fallback refresh. Customer and guest credentials are kept in session storage. New API endpoints require the bundled updated server.

## Latest design merge

Service-specific SVG animations, discovery rows and grouped filters, split service headers, animated booking selections, token stages and the customer/staff dashboard updates have been adapted to live API data. Unavailable queues cannot be joined through discovery, and no mock distances or fake availability are shown. Reduced-motion preferences are respected for decorative SVG animation. The prototype mock engine, demo role switching and seed data are not installed.
