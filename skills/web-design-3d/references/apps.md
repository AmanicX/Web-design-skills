# From journey to durable result

Write actors, roles, per-object ownership, tenant boundary, sensitivity, peak load, deployment, offline and realtime needs first. Preserve the supported stack. Static generation for public stable pages; server-rendered links/forms for simple personalized flows; hydrate isolated interactive tools; SPA only for justified sustained state and navigation. Prefer a modular application with typed boundaries to distributed services without operational need. Reuse identity and shared tokens across public, auth and compact task layouts.

## Build a vertical slice

Example work order: signed-in member opens `/orders?state=open`, selects an owned record, edits a note and returns to the same filter. Define API shape before component state:

```text
PATCH /orders/{id}       identity from trusted session, CSRF proof for cookie writes
body {note: string 1..500, version: positive integer}; reject additional fields
200 {id, note, version}  after commit only
400 malformed | 401 expired | 403 denied or uniform 404 per disclosure policy
409 conflict | 422 field problem | 429 bounded retry | 5xx safe failure + correlation id
```

Validate runtime schema on both sides; use one authoritative policy. Inside transaction load allowed record, check version and update conditionally by tenant, id, owner and version; increment version, enforce constraints, check affected row, persist audit event and commit. On conflict preserve draft, present current server value and offer review. For retried creations reserve a unique actor+tenant+operation key with body fingerprint and stored result atomically; reject mismatched reuse. Use outbox or documented reconciliation for external side effects. Don't keep transactions open during payment/network waits.

|Journey|State contract|Test and recover|
|---|---|---|
|Onboard/login/reset|Provider session, least privilege before membership, accessible recovery.|Expired/reused link, disabled member, return path allowlist.|
|Dashboard, search, filters, sorting|URL owns non-sensitive scope, stable cursor with tie-breaker, page size cap, table headers and units.|Back restores query/focus. Abort old requests **and** ignore stale generations. Distinguish empty, no match and failed.|
|Edit/create/delete|Keep draft, pending lock, meaningful errors, confirmed result, undo for reversible actions.|Double submission, stale tab, partial response, lost connection, unsaved navigation and confirmed destructive action.|
|Settings/notifications|Read-only versus forbidden explicit; server policy and preference versions.|Revocation while open, duplicated realtime event, reconnect with full resync.|
|Upload/export|Progress, cancel, scoped job, authorized download and expiry.|Quota, rejection and expired permission before delivery.|
|Account closure|Reauthentication where warranted, retention and revocation plan.|Confirm scope, invalidate sessions, preserve required records only.|
|Payment|Provider-hosted approved flow with sandbox, server totals and verified callbacks.|Decline, delayed callback, retry and duplicated webhook never fulfill twice.|

Use accessible status regions and linked field errors. Never discard valid inputs on server rejection. Offline: show stale status and safe retry, no private shared cache. Use timeouts and bounded backoff with jitter for retryable idempotent work, respect Retry-After. Paginate before virtualizing; if virtualized, keep focused items mounted and provide accessible indexing or pages. Test large, empty, partial and invalid data. Chart/table contracts: [catalog](components.md).

Store invariants in keys, foreign keys and constraints; index observed tenant/query/order paths, inspect plans and bound connections. Rehearse backward-compatible migrations, restore and retention. Log redacted latency, correlation and errors; health endpoints reveal no internals. Supply project setup, placeholder-only environment variables, migration order, test commands, monitoring, change list and rollback. Prove real session → direct API → reload persisted state with distinct users, and run [security](security.md). Distribution `examples/policy.py` is only an isolated authorization/concurrency model, never proof of provider integration.

## Operator handoff example

Use [placeholder settings](../assets/environment.example) only as an inventory. Map keys to the real framework's configuration API; omit unused integrations. Check server-only prefixes and validate at startup. Stop if a required setting is absent; never place the database URL or signing key in public build variables.

1. Record supported runtime, package manager and lockfile. Run the reviewed project installation and build in a clean workspace. Document the exact scripts found in the manifest and how to run the local server. Use an isolated test store, synthetic members and sandbox provider. Record where mocks stop.
2. For a new required field first deploy compatible nullable storage, keep old readers working, backfill in restartable batches with a checkpoint, verify row counts and tenant invariants, then switch readers. Validate constraints before enforcement. Delay destructive cleanup beyond the rollback window. Rehearse the restore independently from the migration.
3. Run project unit, policy, integration and browser tests. For the bundled isolated analogue, from the distribution root use `python3 -B tests/test_suite.py Contracts.test_permissions`. A real service needs HTTP-level tests with the same actor cases. Smoke a safe read, one reversible synthetic update, reload, conflict and sign-out. Check readiness of required dependencies, queue lag, error rate and request latency without exposing version or connection details publicly.
4. Prepare an operator-led release sequence with exact artifact, configuration, migration and verification ordering. Stop on access leakage, lost updates, elevated errors or unacceptable latency. Roll application back to the previous compatible build and stop new writers before any authorized data recovery. Reconcile events received during cutover. Repeat the same probes and record who can intervene.
