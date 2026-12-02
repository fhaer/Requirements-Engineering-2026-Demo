# Traceability

## Requirement status

### Category 1 – Todo Lifecycle

- **C1-F1 – Create a Todo**
  - Implementation: `src/api.ts`, `src/store.ts`, `TodoModal`
  - Test evidence: store and API tests
  - Status: Implemented

- **C1-F2 – Retrieve Todos**
  - Implementation: `TodoStore.list()`, `/api/todos`, `App`
  - Test evidence: API list tests
  - Status: Implemented

- **C1-F3 – Edit a Todo**
  - Implementation: `PUT /api/todos/:id`, `TodoModal`
  - Test evidence: API test
  - Status: Implemented

- **C1-F4 – Complete or Reopen a Todo**
  - Implementation: `PATCH /api/todos/:id/complete`
  - Test evidence: store and API tests
  - Status: Implemented

- **C1-F5 – Delete a Todo**
  - Implementation: `DELETE /api/todos/:id`, confirmation dialog
  - Test evidence: store and API tests
  - Status: Implemented

### Category 2 – Organization and Views

- **C2-F1 – Search and Filter Todos**
  - Implementation: derived status/category/text filtering in `App`
  - Test evidence: browser smoke and production build
  - Status: Implemented

- **C2-F2 – Select the Next Action**
  - Implementation: `TodoStore.list().summary.focusId`
  - Test evidence: store tests
  - Status: Implemented

- **C2-F3 – Star or Unstar an Open Todo**
  - Implementation: open-only `TodoStore.toggleStar()` and star route
  - Test evidence: store and API tests
  - Status: Implemented

- **C2-F4 – Reset Filters**
  - Implementation: clear-filters control in `App`
  - Test evidence: browser smoke and source review
  - Status: Implemented

- **C2-F5 – Export the Visible Todos**
  - Implementation: `exportCsv()` receiving the derived `shown` list
  - Test evidence: browser smoke and source review
  - Status: Implemented

### Category 3 – Persistence and Reliability

- **C3-F1 – Persist Todos Locally**
  - Implementation: `TodoStore.save()` and JSON snapshot
  - Test evidence: restart persistence test
  - Status: Implemented

- **C3-F2 – Seed Data on First Launch**
  - Implementation: constructor seed branch
  - Test evidence: missing-snapshot store test
  - Status: Implemented

- **C3-F3 – Reject Malformed or Invalid Snapshots**
  - Implementation: JSON parsing and top-level array guard
  - Test evidence: malformed and non-array snapshot tests
  - Status: Implemented

- **C3-F4 – Present Todos in a Stable Order**
  - Implementation: `TodoStore.list()` comparator
  - Test evidence: store and API tests
  - Status: Implemented

- **C3-F5 – Report Loading and Server Errors**
  - Implementation: loading, toast, and server-error states in `App`
  - Test evidence: manual server-stop/start smoke
  - Status: Implemented

### Non-functional requirements

- **C1-NF1 – Responsive Layout**
  - Evidence: responsive CSS and 320/768/1280 px layout smoke
  - Status: Implemented

- **C1-NF2 – Input and Action Accessibility**
  - Evidence: labels and `aria-label` values
  - Status: Partially implemented; automated browser accessibility testing remains deferred

- **C2-NF1 – Runtime HTTP Validation**
  - Evidence: `parseDraft()` guards and invalid API tests
  - Status: Implemented

- **C2-NF2 – Snapshot Integrity**
  - Evidence: restart and all-deleted persistence tests
  - Status: Implemented

- **C2-NF3 – Explicit Startup Recovery**
  - Evidence: missing, empty, malformed, and non-array constructor tests
  - Status: Implemented

- **C3-NF1 – List and Mutation Response Time**
  - Evidence: separate 100-call list and create P95 tests
  - Status: Implemented locally

- **C3-NF2 – UI Initial Feedback**
  - Evidence: loading and server-error state implementation and browser smoke
  - Status: Implemented

- **C3-NF3 – Build Integrity**
  - Evidence: `npm test`, `npm run build`, and CI workflow
  - Status: Implemented

- **C3-NF4 – Atomic Persistence**
  - Evidence: temporary-file rename implementation and restart tests
  - Status: Implemented

## Test evidence

- `src/tests/store.test.ts` verifies todo CRUD, completion, open-only starring,
  focus selection, restart persistence, all-deleted state, seed initialization,
  and startup recovery for malformed/non-array snapshots.
- `src/tests/api.test.ts` verifies create/list/edit/complete/star/delete,
  invalid input, missing resources, 413 payload rejection, malformed JSON,
  and local list/create P95 benchmarks.
- `tests/e2e-smoke.md` provides a repeatable manual browser workflow.
- `npm test` compiles server code and executes Node tests.
- `npm run build` type-checks and builds both server and browser.

## Scope basis

This is an independent preparation example. It is not a mapping of an external
Assignment 1 submission. The implementation and specifications use the official
template conventions for three functional categories and category-based IDs.

## Deferred work

- Authentication and multi-user isolation
- Database migration
- Recurring tasks and reminders
- Automated Playwright end-to-end suite
- Automated accessibility checks
- Repeated P95 benchmark capture from a fixed CI runner
