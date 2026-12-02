# Task Planning

## T0 – Scope and Requirements Review

- **Status:** Complete
- **Purpose:** Establish a controlled preparation scope and align it with the
  official requirements-template conventions.
- **Work:**
  - Identify exactly three functional categories and category-based IDs.
  - Identify NFR categories and measurable acceptance criteria.
  - Add personas, scenarios, scope boundaries, assumptions, and deferred work.
- **Verification:** `system-overview.md`, `fr-todo-management.md`, and
  `nfr-quality.md` contain stable IDs and acceptance criteria.
- **Exit condition:** Scope and requirements are internally consistent and
  independently reviewable.

## T1 – Shared Contracts and Domain State

- **Status:** Complete
- **Purpose:** Define the transport boundary and authoritative local todo state.
- **Work:**
  - Create `TodoDraft` and `TodoDTO` contracts.
  - Implement create, edit, complete/reopen, star, delete, focus, and list behavior.
  - Implement JSON snapshot loading and atomic save behavior.
- **Verification:** Store tests cover lifecycle behavior, focus selection,
  restart persistence, seeding, and invalid snapshots.
- **Exit condition:** Shared types compile and store behavior passes targeted tests.
- **Related requirements:** C1-F1 through C1-F5, C2-F2, C2-F3, C3-F1 through C3-F4.

## T2 – HTTP API

- **Status:** Complete
- **Purpose:** Expose validated server operations while keeping presentation and
  persistence concerns separate.
- **Work:**
  - Register list, create, edit, completion, star, and delete routes.
  - Validate request objects and positive IDs at the HTTP boundary.
  - Return controlled `400`, `404`, `413`, `500`, and success responses.
- **Verification:** API tests cover CRUD, invalid drafts, malformed JSON,
  invalid IDs, completed-todo starring, and 413 payload rejection.
- **Exit condition:** Valid operations succeed and invalid operations do not
  mutate store state.
- **Related requirements:** C1-F1 through C1-F5, C2-F3, C2-NF1.

## T3 – React Interface

- **Status:** Complete
- **Purpose:** Provide a responsive and usable browser workflow.
- **Work:**
  - Implement create/edit dialogs and delete confirmation.
  - Implement status/category/text views, next-action selection, reset, and export.
  - Implement loading, success, and server-error feedback.
- **Verification:** Browser build and manual smoke workflow.
- **Exit condition:** Primary lifecycle and organization workflows operate
  against the server API.
- **Related requirements:** C2-F1, C2-F4, C2-F5, C3-F5, C1-NF1, C1-NF2.

## T4 – Verification and Measurable Quality

- **Status:** Complete
- **Purpose:** Verify implementation against the specified acceptance criteria.
- **Work:**
  - Run Node store and HTTP integration tests.
  - Execute separate list/create P95 checks with 500 seeded todos.
  - Run strict server/browser builds and GitHub Actions.
- **Verification:** `npm test`, `npm run build`, and CI workflow.
- **Exit condition:** Tests pass, build is reproducible, and evidence is linked
  in traceability.
- **Related requirements:** C2-NF2, C2-NF3, C3-NF1, C3-NF3, C3-NF4.

## T5 – Specification and Traceability Review

- **Status:** Complete
- **Purpose:** Keep implementation, requirements, design, tests, and code aligned.
- **Work:**
  - Link each requirement to implementation and test evidence.
  - Record partial evidence and deferred work explicitly.
  - Review stale identifiers and requirement drift.
- **Verification:** [traceability.md](traceability.md) updated after final validation.
- **Exit condition:** Every requirement has evidence or a documented deviation.
