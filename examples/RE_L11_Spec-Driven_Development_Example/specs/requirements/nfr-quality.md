# Non-Functional Requirements

## Category 1: Usability and Accessibility

Category description: Tempo shall remain usable on common devices and expose
interactive controls clearly enough to be operated without a mouse.

### C1-NF1: Responsive Layout

**ID:**

C1-NF1

**Name:**

Responsive Layout

**Description:**

Tempo shall remain usable on mobile, tablet, and desktop widths.

**Measurable acceptance criterion:**

1. At 320 px, 768 px, and 1280 px viewport widths, the page shall have no horizontal page overflow.
2. The main list, create action, search, status navigation, category filter, and export action shall remain visible or reachable.
3. Controls shall not overlap or hide primary content.

**Verification:**

Render the built UI at all three widths and inspect the page and primary controls.

### C1-NF2: Input and Action Accessibility

**ID:**

C1-NF2

**Name:**

Input and Action Accessibility

**Description:**

Interactive fields and icon-only actions shall have usable names
and a visible keyboard-focus indicator.

**Measurable acceptance criterion:**

1. Every form field and icon-only row or sidebar action in create, edit, delete, completion, star, filter, export, and navigation workflows shall have a label or aria-label.
2. Tab navigation shall place visible focus on every interactive control in document order.

**Verification:**

Manual keyboard and accessibility source review.

## Category 2: Security and Data Integrity

Category description: The server shall treat HTTP and persisted input as
untrusted, preserve valid snapshots, and stop explicitly when startup data is
invalid.

### C2-NF1: Runtime HTTP Validation

**ID:**

C2-NF1

**Name:**

Runtime HTTP Validation

**Description:**

Request data shall be validated independently of compile-time TypeScript types.

**Measurable acceptance criterion:**

1. Malformed JSON, non-object bodies, blank or overlong titles, overlong notes, unknown categories or priorities, invalid dates, invalid IDs, and non-boolean completion values shall return HTTP 400.
2. Every rejected request shall leave the todo store unchanged.
3. A JSON body above 16 KB shall return HTTP 413.
4. Valid bodies shall receive their normal success response.

**Verification:**

Node API tests with controlled valid and invalid bodies.

### C2-NF2: Snapshot Integrity

**ID:**

C2-NF2

**Name:**

Snapshot Integrity

**Description:**

A successful mutation shall leave a complete valid snapshot.

**Measurable acceptance criterion:**

1. After create, edit, complete/reopen, star, and delete operations, reconstructing TodoStore from the configured JSON file shall yield the expected todo set in 100% of persistence tests.
2. Deleting every todo shall leave a valid array containing zero rows.

**Verification:**

Node store persistence and restart-construction tests.

### C2-NF3: Explicit Startup Recovery

**ID:**

C2-NF3

**Name:**

Explicit Startup Recovery

**Description:**

Startup shall distinguish missing, valid, and invalid local snapshot data.

**Measurable acceptance criterion:**

1. A missing snapshot shall seed examples exactly once and write valid JSON.
2. An existing empty array shall remain empty.
3. Malformed JSON and valid non-array JSON shall raise an explicit startup error.
4. Invalid startup data shall not be overwritten or reseeded.

**Verification:**

Store constructor tests for missing, empty, malformed, and non-array snapshot files.

## Category 3: Performance, Reliability and Maintainability

Category description: Tempo shall provide prompt local responses, usable
network feedback, reproducible builds, and atomic persistence.

### C3-NF1: List and Mutation Response Time

**ID:**

C3-NF1

**Name:**

List and Mutation Response Time

**Description:**

Local list and create operations shall remain prompt for a small, single-user dataset.

**Measurable acceptance criterion:**

1. With exactly 500 todos in memory and no external contention, at least 95 of 100 repeated GET /api/todos calls shall complete within 250 ms.
2. With the same warm loopback test process and 500 initial todos, at least 95 of 100 repeated create calls shall complete within 250 ms.
3. CI cold-start time is excluded.

**Verification:**

Separate Node HTTP P95 tests for list and create.

### C3-NF2: UI Initial Feedback

**ID:**

C3-NF2

**Name:**

UI Initial Feedback

**Description:**

The UI shall communicate loading and first-request failures.

**Measurable acceptance criterion:**

1. Before the initial request resolves, the UI shall display loading feedback.
2. A failed request shall show a retryable error state.
3. The UI shall not leave an indefinite loader.
4. The UI shall not present failed data as a successful loaded list.

**Verification:**

Browser source review and manual server-stop/start smoke test.

### C3-NF3: Build Integrity

**ID:**

C3-NF3

**Name:**

Build Integrity

**Description:**

Server and browser source shall be type-safe and reproducible.

**Measurable acceptance criterion:**

1. On Node.js 22.12 or newer, npm test shall pass.
2. npm run build shall complete with zero TypeScript or Vite build errors.

**Verification:**

Local commands and GitHub Actions CI.

### C3-NF4: Atomic Persistence

**ID:**

C3-NF4

**Name:**

Atomic Persistence

**Description:**

Todo snapshots shall be written completely before replacing the active file.

**Measurable acceptance criterion:**

1. Every successful mutation shall leave exactly one valid JSON snapshot.
2. No .tmp file shall remain at the configured data path.
3. An interrupted write shall not leave a truncated top-level JSON array.

**Verification:**

Persistence implementation review, restart tests, and all-deleted snapshot test.
