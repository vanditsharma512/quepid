# QueueLess project status and feature backlog

Version 0.2.0 — MongoDB integration build. Source: master PDF v1.0, with user-requested Bank category moved into current scope. This file is the durable reference for future development; update it as features are built and tested.

## Implemented and exercised by automated tests
- Customer signup/login, org admin registration, super admin approval, staff creation, role/tenant access checks.
- Public establishment discovery with category/search/city; service/resource summaries and queue availability.
- General configurable queue, custom required fields, admin creation of branches/services/queues/resources/staff.
- Guest/registered remote joining, QR join link, staff walk-ins, secure tracking credential, scoped token number and idempotent retry; optional contact duplicate check.
- State machine for verified check-in, call, start, complete, cancel, hold/reactivate, no-show; atomic local assignments; pause/resume and basic capacity restrictions.
- Hospital OPD/registration/lab/pharmacy services; doctor matching, authorized staff priority, family profiles, emergency bypass. No clinical triage.
- Restaurant dining/takeaway; party size, seating and accessibility compatibility, best-fit table selection, change party size while waiting, cleaning status. FIFO among eligible compatible groups.
- Bank deposit/withdrawal/account/loan/verification/support; service-specific and flexible shared counters; document checklist.
- Deterministic resource-aware estimate, people ahead for non-restaurant, conservative smart departure and travel update; persistent notifications and wait events; no-show scheduler and long-wait flag.
- Basic appointments: availability, reserve resource interval, reject overlapping capacity, cancel/reschedule; staff activation code path (verify integration test status below).
- Basic metrics calculated from completed tokens and prediction history; public token display excludes personal details.
- SSE scoped invalidations; persistent local JSON store and transaction rollback.
- Synthetic CSV, trained model, held-out evaluation and FastAPI inference; Node optional timeout/fallback client.

## Implemented paths requiring further integration/validation
- Express and Socket.IO optional adapters: npm registry unavailable in build environment, not runtime-tested. Native HTTP/SSE tested. QR PNG requires npm qrcode or Python qrcode; public join link works without it. Check-in QR payload encoded by frontend from staff code.
- Frontend not supplied. Connect teammate's UI to REST + realtime contract; no browser UI tests yet.
- MongoDB adapter, collection/index bootstrap, migration, and source-fixture verification implemented. Mock-driver and HTTP tests passed. Live Atlas connection, actual records, driver/transaction/index behavior and concurrency tests remain pending; run the separate smoke suite.
- Model trained on synthetic simplified queue simulator (no full appointment/no-show/priority simulation, cross-queue/global dispatch or real arrivals). Restaurant error higher; live estimates can differ. Need category-specific calibration, richer datasets and measured real-world validation. Use fallback for priority and reserved appointment cases. Model service binds localhost.
- Production security, accessibility, clinical governance and privacy review pending. Demo uses scrypt instead of bcrypt. Add verified contact/OTP, secret rotation, proper deployment rate limiting, audit retention, HTTPS, secure frontend session handling, guest credential expiry/revocation/recovery, robust notification delivery. No actual patient/bank sensitive data permitted in demo.
- Basic scheduler, hours and reservation integration are not a complete operational scheduling product. No overnight hours, no automatic queue close expiry, no complex appointment/walk-in quota allocation, no global arbitration between different queues sharing a counter, no table merging or flexible reservation time reassignment. Manual staff intervention needed on unusual operational cases. Max wait flag is escalation, not a guarantee. Basic in-app notifications are not delivery-confirmed SMS/push.

## Deferred future features (not included as working features)
- Hospital parent visits and linked automatic next stages; doctor substitution suggestions with consent; advanced patient rescheduling; diagnostic equipment-specific specialized templates.
- Restaurant digital menu, pre-order, POS integration, table combining, advanced reservations and restaurant-specific forecasting; richer floor plan UI to be implemented by frontend teammate.
- Bank dynamic express policy, advanced workload balancing, alternate branches and integration with bank systems. Current queue app never requires banking credentials.
- Other categories: government/public offices, education/college, salons, diagnostic centres as distinct category, retail, vehicle/technical service, events, temples, transport/airport. General queue may serve their basic needs now.
- Batch queue policy, complex hybrid scheduling, multi-stage visits, advanced fairness and counter optimization, crowd forecasting and best-time/alternative branch recommendations.
- Routing API automated travel estimates, geospatial discovery, LLM natural-language queue setup, configurable category template editor, multilingual interfaces, accessibility/UI testing, kiosks/printed ticket integrations.
- Web Push/background service workers, SMS/WhatsApp/email, scheduled appointment reminders beyond basic status, read/delivery tracking, notification retry/deduplication, Redis/BullMQ.
- Export reports, resource utilization/time-series analytics, real-data continuous retraining/version management, pilot validation, multi-branch optimization.
- ERP/POS, subscription/SaaS billing, white-label, public display announcements, mobile application, deployment/monitoring, offline reconciliation.

## Next recommended milestone
Verify the integrated Mongo connection on Atlas, migrate a copy of source data, then connect the frontend to this existing API. Run the same tests against database-backed transactions and a real customer/staff browser session. Verify appointments, QR, Socket.IO, smart arrival and actual Node-to-Python inference. Do not add new categories until the four current categories pass all integration tests.

## v0.2 additions
- Non-destructive source-to-target migration; original seed never executed against Mongo. Optional demo augmentation preserves existing sample IDs and adds missing template services/resources.
- Staff-only reissue for unclaimed imported guest tokens; super-admin provisioning of org admins on existing establishments; offline password reset for incompatible legacy credentials.
- The production-scale async repository, live Atlas validation, migration of unexpected source collections, and real frontend testing remain pending.
