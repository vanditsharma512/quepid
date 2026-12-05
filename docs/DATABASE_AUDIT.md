# Database review and integration audit — v0.2

## Scope and provenance
Reviewed all seven entries in `queueless-server-db.zip`: package.json, .env.example, .gitignore, config/db.js, models/index.js, seed.js, README.md. Compared against the original QueueLess v0.1 API/domain code and master specification. The database ZIP is a Mongoose project plus a synthetic seed script, not a BSON/JSON export of the running Atlas database. Counts below are obtained from executing the supplied seed definitions offline with a recording stub (with relevant Mongoose defaults applied); they do not establish the current live Atlas counts. The original source is preserved and no connection was attempted using private credentials.

| File | Finding and integrated replacement |
|---|---|
| package.json | Mongoose/dotenv only; no HTTP server or tests. Unified backend now uses pinned MongoDB native driver and existing REST/ML modules. |
| .env.example | Connection template only; no usable credentials. New env distinguishes legacy and integrated DB; persistent JWT secret required. |
| .gitignore | Correctly excludes .env/node_modules; retained and expanded with runtime files. |
| config/db.js | Connect-only helper; process.exit on failure, no transaction or schema setup. Replaced by MongoStore connection, schema/index bootstrap, revision checks and transaction lifecycle. |
| models/index.js | Nine models. ObjectId refs conflict with backend string IDs; enum/field mismatches, missing essential collections and relationship constraints. Canonical BSON validators/indexes in schema.js, mapping in migrate.js. |
| seed.js | Deletes eight collections indiscriminately, creates sample data, no users/events, no resource back-links for active tokens. Replaced by read-only preview and explicit transactional import into NEW empty database. Original operational hours preserved. |
| README.md | Standalone seed instructions only; no API integration, migrations or verification. Replaced by MONGODB_SETUP.md and updated API/DB handoff. |

## Fixture counts
| Collection | Original seeded count | Integrated augmented demo (with demo accounts) |
|---|---:|---:|
| Organizations | 4 | 4 |
| Branches | 4 | 4 |
| Departments | 0 | 4 |
| Services | 8 | 15 |
| Queues | 4 | 11 |
| Resources | 8 | 17 |
| Counters | 4 | 4 |
| Tokens | 8 | 8 |
| Users | 0 | 10 |
| Queue events | 0 | 8 import-snapshot events |

Original organizations: Apex National Bank, Spice Route Bistro, MetroCare Multispecialty Clinic, Civic Seva Kendra. Original token states: 3 in service, 4 checked in, 1 waiting remotely. All eight tokens lack a guest tracking credential or customer ownership in seed definitions. The three in-service resource records lack `currentTokenId` even though tokens point to resources; migration reconstructs back-links and expected releases, preserving staff access. Missing legacy events are not fabricated. Imported wait predictions are recomputed, not used as training labels. Counter sequence is raised to at least the largest already issued token number per queue/day.

## Field compatibility map
| Legacy | Integrated |
|---|---|
| ObjectId _id/reference | string id/_id; existing hex values preserved, new UUIDs |
| verificationStatus: verified | status: approved |
| user.active | isActive; incompatible password hashes require explicit reset |
| branch.hours.open/close | queue.openTime/closeTime; branch address/city/timezone |
| service.code/durationDefaults.avg | key/averageServiceMinutes; checklist, active, departmentId |
| queue.tokenPrefix | prefix |
| queue.policy FIFO/Priority/Resource-based/Hybrid | fifo/priority/resource; legacy Hybrid flagged for review |
| limits.activeLimit/dailyLimit | maxActive/maxDaily plus remote limits and walk-in reserve |
| checkInSettings.gracePeriodMins | graceMinutes; physical check-in required |
| resource.serviceCapabilities | serviceIds |
| occupied / estimatedReleaseTime | busy / expectedReleaseAt |
| resource.metadata.seatingArea/accessible | seatingArea / accessible |
| counter.seq | sequence |
| token.priority emergency | urgent, flagged for clinical review; no automated triage |
| token.guestTrackingToken | unknown raw legacy credentials revoked; secure hash/reissue |
| metadata.travelDurationMins | travelMinutes |
| legacy customerName / applicantName | guestName |
| queueevents.eventType/actorRole/oldState/newState/queueVersion | queueEvents.type/actor/previousStatus/newStatus/version |

## Coverage and additions
Original seed covers Bank cash + loan/KYC; Restaurant dine-in + takeaway; Hospital OPD + lab; General document verification + inquiry. Demo completion adds distinct withdrawal, account opening, verification and support (bank); registration and pharmacy (hospital); general service (general); additional compatible resources and 6/8-person tables. Existing combined service names and shared queue IDs are retained, to avoid breaking references. The new general and other missing service-specific queues are created only in demo augmentation. All four branches have template service coverage and compatible resources after augmentation. Real migration does not invent operational services or resources, and reports missing coverage for admins to configure.

## Schema and behavior added
22 logical collections plus `_queuelessMeta`. Operational collections include users, sessions, customerProfiles, organizations, branches, departments, services, queues, resources, tokens, counters, appointments, queueEvents, predictions, notifications, auditLogs, feedback, idempotency. categories, categoryTemplates, visits, modelMetadata reserved for future implementation; their emptiness is intentional. Runtime category templates are code-managed. Appointments, events, auth sessions, predictions and notifications are populated by real API actions, not fake placeholder data. Indexes prevent duplicate emails, scoped service keys, scoped token numbers/counters, event versions, idempotency records and feedback. Appointment overlap and multi-document resource consistency are enforced by the transaction-protected application engine.

## Verification performed
- Original 11 API and JSON tests retained; 8 added migration/adapter tests including actual HTTP on driver-shaped fake, all passing locally.
- Dry-run migration verifies source fixture counts, required fields/types, scoped references, unique IDs/numbering, timestamps, counter floor and resource assignments. Missing source data and legacy credential issues are explicitly reported.
- Real MongoDB driver install and live Atlas validation are blocked here (network/DNS access to npm registry unavailable; no connection credentials supplied). No claim of actual database connection or transaction behavior on Atlas. Use `db:inspect`, `db:migrate`, `db:verify`, and isolated `db:smoke` locally.
- Existing optional Express/Socket.IO runtime paths remain unverified here; native HTTP/SSE works. No frontend supplied.
