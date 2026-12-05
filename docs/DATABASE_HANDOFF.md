# MongoDB teammate handoff — v0.2.0

**Current implementation:** `server/src/db/mongo-store.js` is the integrated native MongoDB repository. `server/src/db/schema.js` creates collections, MongoDB JSON Schema validators and indexes. Local JSON demo remains supported. API IDs are opaque strings: new UUIDs and imported legacy ObjectId hex strings, stored as string `_id` and `id`; all references use the same string IDs. Actual operational timestamps are stored as BSON Date and serialized to ISO UTC. Read `MONGODB_SETUP.md` before migration. Never run the old destructive seed against the integrated database.

## Collection contract

Every record has `id`, `createdAt` except any imported legacy record. See `catalog.js`, `engine.js`, `appointments.js`, `auth.js` and `analytics.js` for actual writes, not just illustrative schemas. Nullable/optional fields must be accepted as shown by implementation. Do not store private raw guest/check-in credentials. The raw demo JSON is generated locally, not included in ZIP.

| Collection | Fields (in addition to id/createdAt) |
|---|---|
| users | name,email,passwordHash,role,isActive,organizationId?,branchId?,serviceIds? (staff assignment) |
| sessions | userId,jtiHash,expiresAt,revokedAt? |
| customerProfiles | userId,name,relationship |
| organizations | name,category,status,adminId,description,templateVersion |
| branches | organizationId,name,address,city,timezone |
| departments | organizationId,branchId,name |
| services | organizationId,branchId,departmentId,key,name,averageServiceMinutes,checklist[],active |
| queues | organizationId,branchId,name,serviceIds[],category,status,version,openTime,closeTime,breaks[],weekdays[],policy,prefix,maxActive,maxDaily,maxRemote,walkInReserve,allowRemote,allowWalkIn,allowAppointments,graceMinutes,arrivalBufferMinutes,bookingCutoffMinutes,appointmentMinutes,appointmentCapacity,maxWaitMinutes,cleaningMinutes,customFields[] |
| resources | organizationId,branchId,name,type,serviceIds[],capacity,seatingArea,accessible,status,currentTokenId,expectedReleaseAt,averageServiceMinutes |
| tokens | organizationId,branchId,queueId,serviceId,category,tokenNumber,operatingDate,customerId,guestName,contactHash,guestHash,joinMethod,joinTime,status,checkInTime,eligibleSince,priority,metadata,travelMinutes,assignedResourceId,appointmentId,appointmentStart,visitId,serviceStartTime,serviceEndTime,version,updatedAt,prediction,arrival,peopleAhead,reservedResourceId?,arrivalRequestedAt?,arrivalDeadlineAt?,arrivalConfirmedAt?,calledAt?,callDeadlineAt?,holdUntil?,delayUsed?,checkInHash?,checkInExpiresAt?,transferredTo?,longWaitFlag? |
| counters | organizationId,queueId,operatingDate,sequence |
| appointments | organizationId,branchId,queueId,serviceId,customerId,guestName,start,end,resourceId,metadata,status,tokenId |
| queueEvents | organizationId,branchId,queueId,tokenId,type,actor,timestamp,version,previousStatus?,newStatus?,reason?,resourceId?,appointmentId? |
| predictions | organizationId,branchId,queueId,tokenId,queueVersion,features,minutes,lower,upper,method,rangeKind?,asOf,modelVersion,fallback,reason? |
| notifications | organizationId,branchId,tokenId,userId,type,message,status,channel,timestamp |
| auditLogs | organizationId,branchId,actor,action,targetId,reason,timestamp |
| feedback | organizationId,tokenId,rating,comment |
| idempotency | keyHash,queueId,fingerprint,tokenId |
| categories / categoryTemplates | Reserved collections for future admin-managed catalog. Current source of truth is versioned `catalog.js`. |
| visits | Reserved for future linked multi-stage visits; current `visitId` is null. |
| modelMetadata | Reserved for database-managed model versions; current source `ml-service/models/metrics.json`. |

Enums: categories `general,hospital,restaurant,bank`; organization status `pending,approved,suspended`; roles `customer,staff,org_admin,super_admin`; queue status `open,paused,closed`; policy `fifo,priority,resource`; token statuses as API.md; appointment status `booked,activated,cancelled,no_show,completed`; resource status `available,held,busy,cleaning,break,unavailable`; priority `normal,priority,urgent`; join method `remote,qr,walk_in,appointment,transfer`. All operational records scoped by tenant/branch. `contactHash` supports best-effort duplicate prevention, not contact verification.

## Recommended indexes and write safety

- users `{email:1}` unique, sessions `{jtiHash:1}` unique, sessions TTL expiresAt (revocations remain until expiry).
- counters `{organizationId:1,queueId:1,operatingDate:1}` unique; `findOneAndUpdate` `$inc` with upsert in a transaction.
- tokens `{organizationId:1,queueId:1,operatingDate:1,tokenNumber:1}` unique, `{queueId:1,status:1,priority:1,eligibleSince:1}`, `{customerId:1,status:1}`, `{queueId:1,customerId:1,serviceId:1,status:1}` and due-deadline indexes. Include familyProfileId when checking registered duplicate bookings. Use transactional counter/quota claims; a query+insert alone has race conditions.
- resources `{branchId:1,status:1,serviceIds:1}`, `{currentTokenId:1}` sparse/partial unique (exclude null). Atomic claim of available resource and checked-in token together; validate tenant and capability. Release with token ownership condition.
- services `{branchId:1,key:1}` unique. queues `{branchId:1,status:1}`. branches `{organizationId:1,city:1}`.
- appointments `{resourceId:1,status:1,start:1,end:1}`, `{queueId:1,start:1,status:1}`; unique start alone is NOT sufficient to prevent overlaps. Serialize reservation claims per resource/queue and enforce interval overlap within transaction; use explicit capacity lock documents or slot claims.
- queueEvents `{queueId:1,version:1}` unique; `{tokenId:1,timestamp:1}`. predictions `{tokenId:1,asOf:-1}`. notifications `{tokenId:1,timestamp:1}`. auditLogs `{organizationId:1,timestamp:-1}`.
- idempotency `{queueId:1,keyHash:1}` unique. guestHash stored hash; no raw credential. Use cryptographically random JWT secret and persistent key material across restarts, otherwise existing guest idempotency replay and sessions will not work. Token display numbers are not credentials.

## Implemented adapter and limitations

The adapter preserves the existing synchronous domain transaction boundary. It caches the normalized collection snapshot; checks a Mongo revision before requests/writes; reloads collections if the revision changes; computes document-level inserts, replacements and deletes; atomically claims the revision and writes changed documents in one replica-set transaction. The CAS marker is `_queuelessMeta` with `_id=state`, schemaVersion=2, revision. Retried writes recompute domain decisions after revision conflicts. Events, token numbers, resource claims and appointment changes commit together. No entire-database replacement on every write.

Use one backend instance for this prototype. The cache and global revision serialize writes; they are not a scalable production repository. Do not edit integrated collections directly via Compass, Atlas UI, old Mongoose seed, or other applications: those writes bypass revision and domain invariants. Use REST or provided migration/reset commands. For scale, refactor to tenant-scoped async repositories, per-resource/queue locks, durable outbox, scheduler leadership, and retention/archival. No TTL deletes or other out-of-band writers are enabled.

Index definitions and actual BSON validators are in `src/db/schema.js`; no separate incompatible Mongoose model is used. Legacy `queueevents` (Mongoose's lowercase collection name) maps to `queueEvents`. Source DB remains unchanged; canonical target must be empty for migration. See audit and migration setup. Live Atlas transaction/index verification remains outstanding until teammate runs the provided tests.
