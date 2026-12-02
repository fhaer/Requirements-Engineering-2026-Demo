# Phase 1: Code Quality & Architecture Review

## Code Quality Findings

### High

- **CI configuration references a nonexistent `preparation` directory** in `.github/workflows/ci.yml`. Cache and working-directory settings prevent the pipeline from reaching tests or build.
- **Status navigation is hidden on mobile** in `web/src/style.css:302-308`, making Today, All todos, and Completed views unreachable below 560 px.
- **A successful mutation followed by refresh failure can look like save failure** in `web/src/App.tsx:50-62`, encouraging retries that can create duplicate todos.
- **Persisted snapshots are not structurally validated** in `src/store.ts:13-18`; invalid array entries can enter runtime state.
- **Failed persistence writes leave in-memory state inconsistent with disk** in `src/store.ts:38-43` and `src/store.ts:73-115`.

### Medium

- Spreadsheet formula injection is possible in `web/src/exportCsv.ts:4-16`.
- Mutation actions have inconsistent error handling in `web/src/App.tsx:65-69` and `web/src/App.tsx:229-231`.
- Todo dialogs do not implement focus containment, Escape handling, or focus restoration in `web/src/TodoDialogs.tsx:10-20` and `web/src/TodoDialogs.tsx:38-48`.
- `web/src/App.tsx:15-287` combines loading, mutation, filtering, presentation, and dialog responsibilities.
- Performance assertions in `src/tests/api.test.ts:90-149` depend on runner timing and may be unstable CI gates.
- The package has no linting or formatting gate in `package.json` or `.github/workflows/ci.yml`.
- README setup and repository structure use stale `preparation` paths.

### Low

- `src/server.ts:8` does not validate `PORT` before calling Express.

## Architecture Findings

### High

- CI targets nonexistent `preparation` paths, preventing automated validation.
- Loaded JSON snapshots lack structural validation and invariant checks.
- Persistence mutation order allows memory/disk divergence after failed writes.
- Mobile status navigation is removed instead of adapted for small viewports.

### Medium

- `App` combines server orchestration, derived state, presentation, and dialog lifecycle.
- Browser code imports server-side contract modules instead of using a formal shared boundary.
- Mutation and refresh failure semantics are inconsistent.
- Temporary persistence files lack cleanup and crash-durability safeguards.
- The API has no version strategy or structured error contract.
- CSV export lacks formula-injection protection.

### Low

- Dialog keyboard behavior is incomplete.

## Critical Issues for Phase 2 Context

- No Critical findings were identified in Phase 1.
- High-priority items that directly affect security or performance analysis:
  - Persistence should be validated and transactional to prevent corrupted or inconsistent state.
  - Mutation/refresh ambiguity can cause stale UI state and duplicate operations.
  - Mobile navigation and modal behavior affect application integrity and accessibility.
  - Spreadsheet export content should be treated as untrusted output.
