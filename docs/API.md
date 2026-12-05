# Frontend API contract v0.2

Base: `http://127.0.0.1:5000/api`. JSON request and response. All standard API responses have `{ "ok": true, "data": ... }`; errors `{ "ok": false, "error": { "code": "CONFLICT", "message": "..." } }`. HTTP 400 validation, 401 login, 403 forbidden, 404 inaccessible/not found, 409 conflict, 422 emergency bypass, 429 rate limit. QR image and SSE are non-JSON. Health API also has envelope. The model service has its own direct JSON responses. All times are ISO UTC, frontend formats using branch timezone. IDs are opaque strings (new UUIDs, preserved 24-character legacy ObjectId strings). Do not validate IDs as UUID-only.

Headers: `Content-Type: application/json`, `Authorization: Bearer ACCESS_TOKEN` for logged-in users, `X-Guest-Token: PRIVATE_CREDENTIAL` for private guest token access. Send a fresh unpredictable `Idempotency-Key: crypto.randomUUID()` per join intent and reuse it only for retries of the same request. Store the private guest credential safely, never display it in public token lists or URL query parameters. No admin role selection on signup. Use `auth/me` to decide role-specific screens. Logout revokes session. Token lifespan 24h. Role enum: customer, staff, org_admin, super_admin; guest is unauthenticated.

## Quick flow

1. `GET /organizations?category=restaurant` => array, each has `branches[].services` and `branches[].queues`. Pick queue and service IDs.
2. `POST /auth/login` with `{"email":"restaurant.staff@queueless.test","password":"QueueLessDemo123!"}` => `{accessToken,user,expiresAt}`.
3. Guest `POST /queues/{queueId}/join` with `{"joinMethod":"remote","guestName":"Demo group","travelMinutes":15,"metadata":{"partySize":4,"seatingPreference":"indoor","accessibleSeating":false}}`. Returns `{token,guestCredential,replayed}`. Token may start `arrival_requested` if leave now.
4. Staff `GET /staff/queues/{queueId}/dashboard` => `{queue,summary,tokens,resources,appointments}`. `POST /tokens/{tokenId}/check-in` (staff verifies physical presence) => token. Or staff obtains `/check-in-code`, guest submits `{code:"123456"}`. Never check in remote customer automatically.
5. Staff `POST /queues/{queueId}/call-next` with `{}` or `{resourceId:"..."}` => assigned token. `POST /tokens/{tokenId}/start-service` then `/complete-service` => state. Restaurant table enters cleaning; timer or staff release.
6. Guest `GET /tokens/{tokenId}` with `X-Guest-Token` to observe updated status and prediction. Subscribe to real-time invalidation to avoid manual refresh. `/tokens/{id}/notifications` returns persistent notifications. `GET /queues/{id}/display` is anonymous safe token/counter display.

## API index

| Method and path | Role | Body/query and output |
|---|---|---|
| GET /health | Public | Service status |
| GET /categories | Public | Templates and recommended services |
| POST /auth/register | Public | name,email,password (customer only) |
| POST /auth/login | Public | email,password -> session |
| POST /auth/register-organization | Public | name,email,password,organization:{name,category,description?} -> pending org + org_admin |
| GET /auth/me | Auth | Current user |
| POST /auth/logout | Auth | {} -> revoked |
| GET /organizations | Public | search,category,city query |
| GET /organizations/:id | Public | Approved establishment + branches/services/queues |
| GET /branches/:id/services | Public | Services with available resource summaries |
| GET /queues/:id/status | Public | Limits/availability, generic estimate, booking URL |
| POST /queues/:id/quote | Public | serviceId?,metadata? -> tailored estimate, no token |
| GET /queues/:id/display | Public | Called / in-service tokens, assigned resource name |
| GET /queues/:id/qr | Public | Joining URL and qrImageEndpoint |
| GET /queues/:id/qr-image | Public | PNG, needs qrcode npm or Python qrcode |
| POST /queues/:id/join | Guest/customer/staff | See payload below |
| GET /tokens/:id | Owner/guest/scoped staff | Token and prediction |
| GET /tokens/:id/notifications | Owner/guest/scoped staff | Notification list |
| GET /customer/tokens | Customer | Active + historical own tokens |
| GET /customer/appointments | Customer | Own appointments |
| GET /customer/family | Customer | Own linked profiles |
| POST /customer/family | Customer | name,relationship -> profile ID |
| POST /tokens/:id/check-in-code | Staff | {} -> 6 digit code, expiresAt, qrPayload |
| POST /tokens/:id/check-in | Owner/guest/staff | {code} for customer/guest; {} for verified staff check-in |
| POST /tokens/:id/confirm-arrival | Owner/guest/staff | {} -> records intent, not physical check-in |
| POST /tokens/:id/travel | Owner/guest/staff | travelMinutes:0–180 |
| POST /tokens/:id/request-delay | Owner/guest/staff | {} -> one temporary hold |
| POST /tokens/:id/party-size | Owner/guest/staff | partySize:1–30, waiting restaurant token only |
| POST /tokens/:id/cancel | Owner/guest/staff | optional reason |
| POST /tokens/:id/feedback | Owner/guest/staff | rating:1–5,comment?; completed only |
| GET /staff/queues | Staff/admin | Scoped queue list |
| GET /staff/queues/:id/dashboard | Staff/admin | Queue + summary/tokens/resources/appointments |
| GET /staff/queues/:id/history | Staff/admin | Queue events |
| POST /queues/:id/call-next | Staff/admin | resourceId?; atomic pair claim |
| POST /tokens/:id/start-service | Staff/admin | {} |
| POST /tokens/:id/complete-service | Staff/admin | {} |
| POST /tokens/:id/hold | Staff/admin | reason? |
| POST /tokens/:id/reactivate | Staff/admin | reason?; joins back in eligible order |
| POST /tokens/:id/no-show | Staff/admin | reason? |
| POST /tokens/:id/priority | Staff/admin | priority:normal/priority/urgent, reason required; hospital/priority queues |
| POST /tokens/:id/transfer | Staff/admin | destination queueId,serviceId?,metadata?,reason? (same branch; no appointment transfer) |
| POST /queues/:id/pause / resume | Staff/admin | reason? |
| PATCH /resources/:id/status | Staff/admin | status:available/break/unavailable/cleaning, expectedReleaseAt? or delayMinutes + reason for busy resource |
| GET /appointments/availability | Public | queueId,from ISO,count?,serviceId?,resourceId?,metadata JSON URL-encoded |
| POST /appointments | Customer/staff/admin | queueId,start ISO,serviceId?,resourceId?,metadata?,guestName for staff booking |
| POST /appointments/:id/cancel | Owner/staff/admin | {} (booked) |
| POST /appointments/:id/reschedule | Owner/staff/admin | start,resourceId? (booked) |
| POST /appointments/:id/activate | Staff/admin | {} after physical arrival within window -> appointment + linked token |
| GET /admin/organizations | Org/super admin | Scoped organizations incl pending |
| POST /admin/organizations | Super admin | name,category,description?,admin:{name,email,password} |
| PATCH /admin/organizations/:id/status | Super admin | status:pending/approved/suspended |
| GET /admin/organizations/:id/config | Org/super admin | Org + branches/departments/services/queues/resources/staff |
| POST /admin/branches | Org/super admin | organizationId,name,address,city,timezone? |
| PATCH /admin/branches/:id | Org/super admin | name/address/city |
| POST /admin/departments | Org/super admin | branchId,name |
| POST /admin/services | Org/super admin | branchId,key,name,departmentId?,averageServiceMinutes?,checklist? |
| PATCH /admin/services/:id | Org/super admin | name,averageServiceMinutes,checklist |
| POST /admin/queues | Org/super admin | branchId,name,serviceIds + queue settings below |
| PATCH /admin/queues/:id | Org/super admin | Queue settings/name |
| POST /admin/resources | Org/super admin | branchId,name,type,serviceIds,capacity?,seatingArea?,accessible?,averageServiceMinutes? |
| PATCH /admin/resources/:id | Org/super admin | name,capacity,averageServiceMinutes,serviceIds (idle only) |
| POST /admin/staff | Org/super admin | branchId,name,email,password,serviceIds? |
| PATCH /admin/staff/:id | Org/super admin | isActive,serviceIds |
| GET /admin/analytics | Org/super admin | organizationId?,branchId?,queueId? |
| GET /admin/audit | Org/super admin | Audit records |
| GET /admin/platform | Super admin | Organizations/users/count/metrics |

## Joining payload by category

Common: `{serviceId?,joinMethod:"remote"|"qr"|"walk_in",guestName?,contact?,travelMinutes?:number,metadata?:object,familyProfileId?:string}`. Staff uses walk_in and creates physically present token. Remote and QR are not automatically checked in; QR route is a public join page. Contact is optional, hashed for duplicate checks, no OTP delivery yet. Use logged-in ID for reliable duplicate detection. Without verified contact, guest duplicates cannot be perfectly prevented. Guest credential returned on join is required for token access. A staff walk-in may pass credential to customer via safe UI; if no phone, use public display/printed token.

Restaurant dining `metadata:{partySize:4,seatingPreference:"indoor"|"outdoor"|"any",accessibleSeating:false}`. Restaurant takeaway is a counter-based queue. Hospital `metadata:{doctorId?,patientName?,emergency?:boolean}`; emergency true returns 422 and must direct person to immediate onsite medical attention. Family profile ID is top-level, owned by customer. General/Bank `metadata:{partySize?:number,...customFields}`. No banking account or medical diagnosis field is needed. Queue custom fields support text, number, boolean and required flags; never collect unnecessary sensitive information.

Token statuses: `waiting_remote`, `arrival_requested`, `checked_in`, `called`, `in_service`, `on_hold`, `completed`, `cancelled`, `no_show`, `expired`, `transferred`. Scheduled appointments are separate records until staff activation. Terminal statuses cannot be arbitrarily reopened. Token object has id,tokenNumber,organizationId,branchId,queueId,serviceId,category,customerId,guestName,joinMethod,joinTime,checkInTime,eligibleSince,priority,metadata,travelMinutes,status,assignedResourceId,appointmentId,appointmentStart,visitId,serviceStartTime,serviceEndTime,version,prediction,arrival,peopleAhead,operatingDate. Optional deadlines/timestamps as lifecycle progresses. `prediction` has minutes/lower/upper (nullable when unavailable), method (`resource_baseline`, `ml`, `unavailable`), asOf, modelVersion, rangeKind, optional reason. `arrival`: leaveInMinutes,leaveAt,travelMinutes,bufferMinutes,action,estimatedServiceAt,asOf or null. Use leaveAt for local countdown, refresh on updates. Never guarantee exact wait. Restaurant peopleAhead is null. `longWaitFlag` indicates staff should review.

Queue settings: policy (`fifo`, `priority`, `resource`), prefix, openTime/closeTime (HH:MM, no overnight), breaks [{start,end}], weekdays (0=Mon), maxActive,maxDaily,maxRemote,walkInReserve,allowRemote,allowWalkIn,allowAppointments,graceMinutes,arrivalBufferMinutes,bookingCutoffMinutes,appointmentMinutes (slot interval),appointmentCapacity,maxWaitMinutes,cleaningMinutes,customFields:[{key,label,type,required}]. See catalog.js for exact defaults and validation bounds. Reservation occupies at least service duration (+ cleaning for tables) even if slot interval is shorter. The appointment customer must still check in and wait for the assigned resource if delayed.

## Real-time (tested SSE; optional Socket.IO)

Always fetch an initial authorized REST snapshot. On invalidation, refetch token or dashboard. On reconnect, resubscribe and refetch. Do not use event payload as authoritative state.

Socket.IO (after npm install):
```js
const socket=io('http://127.0.0.1:5000',{auth:{accessToken}}); // omit for guest
socket.emit('subscribe',{kind:'token',id:tokenId,guestToken},ack=>console.log(ack));
socket.on('state:updated',()=>refetchToken());
// kind:'staff', id:queueId for staff; kind:'public', id:queueId for public
```
SSE alternative: `GET /api/events?kind=token&id=TOKEN_ID` with Bearer or X-Guest-Token headers; use fetch streaming or fetch-event-source. Browser EventSource can't attach headers, so use it only for public subscriptions. `event: connected`, `event: state:updated`, periodic heartbeat comments. Do not put credentials in URL. On invalidation fetch current authorized REST state. Optional packages were unavailable for runtime verification here; fallback SSE was exercised by tests.

## v0.2 Mongo integration additions
- `GET /health` returns `data.storage` as `mongodb` or `local_json`; version `0.2.0`. No silent Mongo fallback.
- `POST /admin/organizations/:id/admins` — super-admin only; body `{name,email,password}`; creates an organization admin for an existing imported organization.
- `POST /tokens/:id/tracking-credential` — authorized staff only; empty body. For an imported token without customer ownership or an existing guest hash only. Returns `{tokenId,guestCredential}` once; deliver privately to the verified customer. Do not expose it in URLs or public screens.
- Source seed queues may serve multiple services; send `serviceId` explicitly in joins and appointment requests. Imported queues retain actual business hours. Resource status `busy` corresponds to the legacy `occupied` status.
