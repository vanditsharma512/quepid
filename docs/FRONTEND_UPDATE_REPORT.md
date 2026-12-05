# Quepid — frontend design update

## Inputs and approach
- `Quepid_FullStack_Integrated(1).zip`: working integrated API, roles, database adapter, trained model and live React pages.
- `Quepid-frontend (3).zip`: latest visual prototype. Compared with the earlier supplied `Quepid-frontend (1).zip` to identify the new design changes.
- New prototype still uses a mock engine, mock data and simulated role switching. Replacing the live frontend wholesale would regress actual functionality, so only the new visual changes were merged and adapted to the live page components.

## Merged changes
| Area | Integration |
|---|---|
| Landing | Animated category showcase with actual category IDs; illustrative preview stays labelled. |
| Explore | Grouped category rows, animated service headers, category filters and live queue counts; server availability and service search preserved. |
| Booking | Animated category selection and choice cards, split selection summary, digital token stage; existing service ID, custom fields, family profile, idempotency and remote eligibility retained. |
| Tracking | Animated token stage, editorial status/estimate layout, visible check-in action, real notifications, lifecycle and activity. Private credential handoff remains. |
| Customer overview | Primary active token card and empty-state service hero; other active tokens and history still accessible. |
| Staff overview | Category hero and actual called/in-service token/resource data; all existing live queue controls retained. |
| Theme | Hospital ECG, restaurant steam, bank charts, general clock animation. Maps live API category keys to prototype scene names; reduced-motion CSS retained. |

The older prototype admin, staff, appointment and authentication data layers were not restored. Existing integrated admin, platform and appointment screens remain in place. No new backend features or database schemas were introduced by this visual merge.

## Verification
- Server and ML source/artifact files unchanged from supplied full-stack ZIP.
- `npm test`: 23 passed, 0 failed (local regression/API-contract suite, not live Atlas).
- TypeScript parser/transpiler and local import/export checks: 53 frontend modules, zero reported errors.
- Frontend npm installation was attempted but did not complete before the bounded timeout. No actual Vite build or browser rendering was performed here.
- No credentials, node_modules, or Python virtual environments packaged. No database writes were performed.

## Acceptance on your PC
1. Copy existing server `.env` locally. Retain `queueless_v02`; do not migrate or seed. Follow the root README to start the backend, ML service and updated frontend.
2. Run `npm run build` in frontend before starting Vite.
3. Check landing and Explore, all category filters, open/closed queue states, booking and guest tracking.
4. Test a fresh remote token in the correct staff queue: issue check-in code, enter it, call next when a compatible resource is free, start service, complete service. Check customer tracking and notifications update.
5. Check account roles, appointments, staff resource changes, admin configuration and platform management.
6. Test mobile layout and reduced motion.
