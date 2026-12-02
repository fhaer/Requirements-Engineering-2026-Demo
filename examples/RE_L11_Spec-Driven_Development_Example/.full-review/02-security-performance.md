# Phase 2: Security & Performance Review

## Security Findings

### High

- **Persisted snapshot content is not validated** (`src/store.ts:14-18`, `src/store.ts:47-68`, `src/store.ts:96-114`). CWE-20: invalid IDs, types, enum values, dates, and state combinations can enter runtime data.

### Medium

- **Unauthenticated mutations are exposed** (`src/api.ts:65-110`, `src/server.ts:11`). CWE-306: the API allows create, update, complete, star, and delete operations without identity or authorization.
- **Mutations are not transactional** (`src/store.ts:38-43`, `src/store.ts:74-114`). CWE-460: memory can change even when persistence fails, leaving disk and memory inconsistent.
- **CSV export permits formula injection** (`web/src/exportCsv.ts:4-16`). CWE-1236: titles and notes beginning with `=`, `+`, `-`, `@`, tab, or carriage return can become spreadsheet formulas.
- **Concurrent UI mutations and refreshes can race** (`web/src/App.tsx:23-53`, `web/src/App.tsx:65-69`, `web/src/App.tsx:216-231`). CWE-362: stale refresh responses and duplicate actions can overwrite or repeat state changes.
- **CI configuration is broken and lacks security automation** (`.github/workflows/ci.yml:10-24`, `package.json:5-30`). The `preparation` path does not exist, and the workflow has no audit or code-scanning gate.

### Low

- **Network exposure is not constrained** (`src/server.ts:11`). Binding without a host listens beyond loopback unless separately restricted.
- **Modal dialogs lack complete keyboard focus behavior** (`web/src/TodoDialogs.tsx:12-21`, `web/src/TodoDialogs.tsx:52-94`).
- **Security headers are missing** (`src/api.ts:57-62`, `src/api.ts:118-120`, `src/server.ts:11`).

### Dependency Assessment

- `npm audit --omit=dev`: 0 production vulnerabilities.
- `npm audit` reported 0 development vulnerabilities.

## Performance Findings

### High

- **Every mutation rewrites the complete JSON file** (`src/store.ts:38-43`, `src/store.ts:73-115`). Synchronous JSON serialization and I/O block Node and grow with collection size.
- **The API has no pagination or collection bounds** (`src/store.ts:46-63`, `src/api.ts:65-67`, `web/src/App.tsx:212-215`). Full lists and full DOM rendering become costly as data grows.
- **Mutations trigger full reload races** (`web/src/App.tsx:23-53`, `web/src/App.tsx:65-69`, `web/src/App.tsx:229-231`). Duplicate network work and out-of-order responses increase latency and stale-state risk.
- **Single-file persistence is a horizontal scalability barrier** (`src/store.ts:9-22`, `src/server.ts:8-10`). In-memory state and fixed snapshots diverge across processes or replicas.

### Medium

- **ID lookups and derived collection calculations are repeated** (`src/store.ts:47-63`, `src/store.ts:81-114`). Mutation lookups are linear and focus/list derivation repeatedly allocates and sorts.
- **List responses disable browser caching** (`src/api.ts:60-67`, `web/src/App.tsx:23-25`). Full responses are fetched and reconstructed after mutations.
- **Search and DOM rendering scale linearly** (`web/src/App.tsx:39-46`, `web/src/App.tsx:212-215`). Keystroke filtering allocates over every todo and the table renders every visible row.
- **CSV export is synchronous and unbounded** (`web/src/exportCsv.ts:3-22`, `web/src/App.tsx:184-186`). Large exports create unbounded strings and arrays in the browser.
- **The bundle, font loading, and serving strategy are unoptimized** (`web/dist/assets/index-DveK0Ff-.js`, `web/dist/assets/index-DveK0Ff-.css`, `web/vite.config.ts:5-12`, `web/index.html:9-11`). A single bundle, external fonts, and no compression dependency affect slow connections.
- **Benchmarks do not cover disk persistence or collection growth** (`src/tests/api.test.ts:90-149`, `.github/workflows/ci.yml:16-24`). Current P95 checks run in-memory and may miss disk, concurrent, and large-data behavior.

## Critical Issues for Phase 3 Context

- No Critical findings were identified in Phase 2.
- Testing should cover persistence failures and snapshot validation.
- Testing should include concurrent mutation/refresh behavior and CSV formula neutrality.
- Security and performance requirements need end-to-end coverage; loopback/auth exposure should be classified against deployment assumptions.
- CI repair is prerequisite to reliable test and build gates.
