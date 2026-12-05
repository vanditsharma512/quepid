# Quepid integration report

## Source audit and implementation decisions
The supplied frontend used a prototype mock engine, local demo users and client-owned token/appointment states, separate category identifiers, and hypothetical data models. The supplied backend implements real auth, role/tenant constraints, a shared queue engine, MongoDB persistence and Python prediction. The integration replaces prototype data sources with the actual server contract (`{ok,data}` responses, bearer sessions, guest credentials, IDs, service selection, HTTP verbs). The original landing page, design tokens, theme palettes, visual card primitives, token ticket, navigation shell and category branding are retained; operational screens are adapted to the actual data models. The four internal category keys remain `hospital`, `restaurant`, `bank`, `general`.

## Feature map
| Feature | Integrated interface / implementation |
|---|---|
| Public discovery | Real categories, approved establishments, branches, multi-service queues, search/filter, opening times and current estimated wait |
| Accounts | Customer sign-up/sign-in, business registration, server-issued role, role-protected routes, session restoration and logout |
| Guest join | Remote or QR join with explicit service, quote, travel time, idempotent request and private tracking credential |
| Customer join | Account ownership, duplicate prevention, family profiles, custom fields and service-specific metadata |
| Digital token | Real state, estimate range, prediction source, smart arrival, travel edits, status/timeline, check-in code, delay, cancel, transfer, feedback, in-app alerts |
| Appointments | Availability by branch-local day, service and compatible resource; reserve, reschedule, cancel, staff activation |
| General queue | Custom services, staff-assisted check-in, FIFO/priority/resource scheduling and configurable metadata |
| Hospital | Department/service setup, doctor selection, family bookings, clinician-authorized priority and emergency-bypass messaging |
| Restaurant | Party size, seating preferences, accessibility, compatible table matching, cleaning and party-size changes |
| Bank | Service selection/checklist, counter capability and atomic call-next |
| Staff | Scoped queue selection, dashboard, walk-ins, call-next, verified check-in, start/complete, holds/reactivate/no-show/cancel, priority, transfer, check-in and legacy guest credential handoff |
| Resources | Available/break/unavailable/cleaning and delay operations as allowed by server |
| Org admin | Branch, department, service, queue, resource and staff management; queue builder, policy/custom field editor, appointments, QR/public display, notifications, analytics and audit |
| Platform admin | Approve/suspend organizations, create organizations and provision admins, inspect configuration, read-only supported category templates |
| Real-time | Socket.IO scoped subscriptions for token/staff/public display screens, query invalidation and 8-second polling fallback; no fake timer-driven queue mutations |
| Persistence | Existing MongoDB adapter and database names; no new schema migration |

The server is authoritative: an action may be rejected because of opening hours, capacity, token state, compatibility, permission or an appointment conflict. UI displays returned errors. No role self-assignment or unverified customer check-in. No unsupported deletion, invented scheduling policies or simulated live records. The old mock engine and inactive mock pages have been removed from the deliverable. Marketing illustrations remain static and are not operational data.

## New and enhanced API contracts
- Public queue status and discovery now include safe service descriptors, appointment interval, grace period and policy.
- Authorized token reads, customer token lists and staff dashboards include safe organization/branch/service/resource context, and availability of a legacy tracking credential issuance. Hashes are not exposed.
- `GET /api/tokens/:id/events`: authorized token-only event type/time/id.
- `GET /api/customer/notifications`: authenticated customer's notifications only.
- `POST /api/customer/notifications/read`: `{ids:[...]}` or `{}` for all own notices; returns count. No other customer's records can be changed.
- `GET /api/staff/queues/:id/tokens`, `/appointments`, `/notifications`: organization/branch/service scoped records.
- `GET /api/staff/queues`: safe organization, branch, timezone and permitted services.
- `PATCH /api/admin/departments/:id`: update department name with admin scope.
- `POST /api/admin/queue-builder`: `{queue:{branchId,name,serviceIds,...},resources:[{name,type,...}]}`. Creates the queue and linked resources atomically. Invalid resource rolls back the entire creation.

The older `API.md` and Postman collection document the original contract and are retained as reference; this report documents extensions.

## Verification performed
- 19 original backend tests: passed.
- Four new integration regression tests using the actual frontend JavaScript API adapter against an isolated running Node API: passed. Includes discovery/guest join/idempotency/check-in/events, staff scope, customer notification ownership, atomic queue builder rollback.
- All 48 reachable frontend JS/JSX source modules parsed and their local import paths resolved; no missing local named exports or undefined identifiers in the static check.
- No live Atlas credentials used. Previous v0.2 live tests passed on the owner's PC, not a new live database validation of this release.
- npm package registry was inaccessible in this environment. Vite build, full browser click-through, real Socket.IO browser handshake and live ML inference request from this release have not been verified. The new UI is an integration candidate, not a production-certified application. Test output is in `integration-tests.txt`.

## Browser acceptance checklist (run locally)
1. Install and build frontend. Open landing/explore, verify four categories and real organization data. Open Network tab and confirm API responses use the configured Node server, not the old mock.
2. Use a general queue that is open and has an available resource. Join as a guest, save the private credential and check tracking. Open a separate browser profile for staff, find the token, issue the check-in code, check in as the guest, call/start/complete as staff. Verify the guest status updates, public display contains only token number/resource, and the token survives refresh. Check notification and activity history.
3. Log in as a customer, join a different available service, verify duplicate prevention, travel update, appointment booking/reschedule/cancel, and notification read. Verify cross-account token access is denied.
4. Hospital: select an OPD doctor or family member; verify staff-only priority. Restaurant: select party size and confirm assigned table capacity; complete service and check cleaning. Bank: choose a service and confirm compatible counters. Check availability or modify demo queue settings if a test falls outside operating hours.
5. Admin: create a test department/service/queue/resource/staff using the real forms. Confirm the resulting objects persist. Try queue builder with a resource error and ensure it does not create a partial queue. Test QR link and actual analytics. Avoid altering important existing organizations while testing.
6. Super admin: register a separate test business, confirm pending organization is not publicly discoverable, configure it as its admin, approve as super admin and confirm discovery. Use only demo/test records.
7. Inspect `/health` on the ML service and prediction source in token tracking. Confirm a prediction request reaches Python and returns a valid model result; a deterministic fallback is allowed if not. The model uses synthetic data and its real-world accuracy is unproven.
8. If rerunning live smoke tests, use a NEW isolated `SMOKE_MONGODB_DB` and temporarily enable `ALLOW_MONGO_SMOKE`. Never reuse the retained previous smoke DB or main database. Disable afterward.

## Limitations / backlog
In-app alerts only; external SMS, WhatsApp, push and email delivery are not configured. Real route/map travel estimates are not implemented; travel is entered manually. Categories are fixed by backend templates; additional categories, arbitrary role switch, AI onboarding, multi-stage visits, advanced analytics, larger-scale MongoDB architecture and production hardening remain backlog. Browser-local display preferences are not account-level settings. Pending organizations may configure their entities but cannot offer public booking until approved. The system still uses a prototype whole-state cache and revision-checked Mongo transaction design, intended for a single application instance. Do not deploy with demo credentials or expose secrets. Feature status in the original specification is aspirational where not covered here.
