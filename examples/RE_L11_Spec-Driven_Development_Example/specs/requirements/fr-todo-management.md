# Functional Requirements

## Shared rules

- Todo IDs are positive, base-10, safe integers.
- Titles are required, trimmed, and limited to 100 characters.
- Notes are optional, trimmed, and limited to 500 characters.
- Categories are limited to Work, Personal, Health, Learning, and Errands.
- Priorities are limited to low, medium, and high.
- Due dates are empty or real calendar dates in YYYY-MM-DD format.
- Create and edit requests cannot set server-generated fields.
- Unknown IDs return HTTP 404.
- Invalid requests return HTTP 400 and do not mutate stored todos.
- A JSON body above 16 KB returns HTTP 413.

## Category 1: Todo Lifecycle

Category description: A local user creates and maintains individual todos.

### C1-F1: Create a Todo

**ID:**

C1-F1

**Name:**

Create a Todo

**Short description:**

Create a new task with a title and the user's selected organization fields.

**Inputs:**

title, notes, category, priority, and dueDate.

**Preconditions:**

The application server is reachable.

**Rules / steps:**

1. Trim the title and notes.
2. Reject blank or overlong titles, overlong notes, unsupported categories or priorities, and invalid dates.
3. Assign a positive ID and server timestamps.
4. Store the todo as open and unstarred.

**Outputs:**

HTTP 201 and the new TodoDTO.

**Acceptance criteria:**

1. A valid submission closes the create dialog and makes the new todo visible.
2. The new todo appears once and is listed as open.
3. An invalid submission leaves the stored todo set unchanged.
4. An invalid submission exposes a controlled error message.

### C1-F2: Retrieve Todos

**ID:**

C1-F2

**Name:**

Retrieve Todos

**Short description:**

Read all todos and summary values from authoritative server state.

**Inputs:**

HTTP GET /api/todos.

**Preconditions:**

The todo store is initialized.

**Rules / steps:**

1. Load every open and completed todo.
2. Calculate count, open, completed, and focusId.
3. Return the current todo representations and summary.

**Outputs:**

HTTP 200 and TodoListResponse.

**Acceptance criteria:**

1. Initial loading returns every stored todo.
2. Summary counts equal the represented todo states.
3. Every post-mutation refresh returns the authoritative server state.

### C1-F3: Edit a Todo

**ID:**

C1-F3

**Name:**

Edit a Todo

**Short description:**

Replace the editable fields of an existing todo.

**Inputs:**

A positive todo ID and a complete valid TodoDraft.

**Preconditions:**

The todo exists and the edit dialog contains its current values.

**Rules / steps:**

1. Validate the complete draft.
2. Preserve id, completed, starred, createdAt, and completedAt.
3. Replace title, notes, category, priority, and dueDate.
4. Persist the snapshot.

**Outputs:**

HTTP 200 and the updated TodoDTO, or HTTP 404 if the ID does not exist.

**Acceptance criteria:**

1. Saving changes the selected todo only.
2. The edit operation creates no additional todo.
3. Invalid data causes no mutation.

### C1-F4: Complete or Reopen a Todo

**ID:**

C1-F4

**Name:**

Complete or Reopen a Todo

**Short description:**

Change the completion state of an existing todo.

**Inputs:**

A positive todo ID and boolean completed.

**Preconditions:**

The todo exists.

**Rules / steps:**

1. If completed is true, set completed to true and completedAt to the current UTC timestamp.
2. If completed is false, set completed to false and completedAt to null.
3. Recalculate summary and next-action values.

**Outputs:**

HTTP 200 and the updated TodoDTO, or HTTP 404 if the ID does not exist.

**Acceptance criteria:**

1. Completion removes the todo from open views and adds it to Completed.
2. Reopening restores the todo to open views.
3. A completed todo is not eligible as the next action.

**State model:**

- Open: completed=false, completedAt=null
- Completed: completed=true, completedAt=<UTC timestamp>

### C1-F5: Delete a Todo

**ID:**

C1-F5

**Name:**

Delete a Todo

**Short description:**

Permanently remove a todo after explicit confirmation.

**Inputs:**

A positive todo ID.

**Preconditions:**

The user confirmed deletion and the todo exists.

**Rules / steps:**

1. Reject invalid IDs.
2. Remove the matching row.
3. Persist the remaining array.
4. Recalculate summary and next-action values.

**Outputs:**

HTTP 204 after success or HTTP 404 for an unknown ID.

**Acceptance criteria:**

1. Cancelling deletion makes no mutation.
2. Confirmation removes the selected row.
3. The deleted row remains absent after restart.

## Category 2: Organization and Views

Category description: The system helps a local user find, organize, prioritize,
and export the visible task set without changing stored data while filtering.

### C2-F1: Search and Filter Todos

**ID:**

C2-F1

**Name:**

Search and Filter Todos

**Short description:**

Narrow the list by status, category, and text.

**Inputs:**

Status view, category, and text.

**Preconditions:**

Todo data is loaded.

**Rules / steps:**

1. Apply status, category, and text predicates together.
2. Search title, notes, and category without case sensitivity.
3. Derive filtering in the browser without issuing a mutation.

**Outputs:**

The shown todo set and shown/total counts.

**Acceptance criteria:**

1. Today contains open todos only.
2. Completed contains completed todos only.
3. All contains open and completed todos.
4. Search and category cannot reveal todos outside the selected status view.

### C2-F2: Select the Next Action

**ID:**

C2-F2

**Name:**

Select the Next Action

**Short description:**

Choose a starred or prioritized open todo for the focus card.

**Inputs:**

The current open todo set.

**Preconditions:**

A TodoListResponse is available.

**Rules / steps:**

1. Exclude completed todos.
2. Prefer starred open todos.
3. Otherwise rank priority high, medium, then low.
4. Prefer the earliest dated todo and place missing due dates after dated todos.
5. Break exact ties by descending ID.

**Outputs:**

focusId and the displayed Next action.

**Acceptance criteria:**

1. The focus follows the documented ordering.
2. If no open todo exists, focusId is null.
3. The UI presents a clear-slate state when no open todo exists.
4. Completed todos cannot become or remain the next action.

**Model:**

1. Hard filter: completed=false.
2. Ordering: starred, priority, due date, descending ID.

### C2-F3: Star or Unstar an Open Todo

**ID:**

C2-F3

**Name:**

Star or Unstar an Open Todo

**Short description:**

Mark or remove an open todo from next-action preference.

**Inputs:**

A positive todo ID.

**Preconditions:**

The todo exists and is open.

**Rules / steps:**

1. Toggle starred.
2. Persist the snapshot.
3. Reject or ignore a request for a completed todo.

**Outputs:**

HTTP 200 and the updated TodoDTO, or HTTP 404 for an unknown or completed todo.

**Acceptance criteria:**

1. An open starred todo precedes an unstarred todo in focus selection.
2. Completing a starred todo removes it from focus selection.
3. Reopening the todo does not accidentally make it starred unless it remained starred.

### C2-F4: Reset Filters

**ID:**

C2-F4

**Name:**

Reset Filters

**Short description:**

Clear text and category filters while preserving status.

**Inputs:**

Clear-filters action.

**Preconditions:**

The todo list has loaded.

**Rules / steps:**

1. Set search to empty text.
2. Set category to all.
3. Preserve Today, All, or Completed.
4. Do not mutate todo state or persisted data.

**Outputs:**

Recalculated shown todo set.

**Acceptance criteria:**

1. Search and category return to their defaults.
2. The active status view remains unchanged.
3. Shown and total counts update.

### C2-F5: Export the Visible Todos

**ID:**

C2-F5

**Name:**

Export the Visible Todos

**Short description:**

Export the currently displayed todos as a CSV file.

**Inputs:**

The current status, category, and search result set.

**Preconditions:**

The browser supports file downloads.

**Rules / steps:**

1. Export shown rows only.
2. Escape quotes and commas.
3. Generate tempo-todos.csv.

**Outputs:**

A browser CSV download.

**Acceptance criteria:**

1. Exported columns are title, notes, category, priority, due date, and completed status.
2. Filters determine included rows.
3. An empty result is a valid header-only CSV.

## Category 3: Persistence and Reliability

Category description: Todo data is retained locally and loaded with predictable
startup behavior. UI feedback and stored-state recovery remain transparent.

### C3-F1: Persist Todos Locally

**ID:**

C3-F1

**Name:**

Persist Todos Locally

**Short description:**

Retain todo state across application restarts.

**Inputs:**

A successful create, edit, completion, star, or delete mutation.

**Preconditions:**

The configured data directory is writable.

**Rules / steps:**

1. Update in-memory state.
2. Write a complete JSON snapshot to a temporary file.
3. Atomically rename the temporary file over the active snapshot.

**Outputs:**

A valid JSON snapshot containing the complete todo array.

**Acceptance criteria:**

1. Restart restores existing rows and summary values.
2. Deleting every row persists an empty array.
3. Seed data is not restored after an existing snapshot is intentionally emptied.

### C3-F2: Seed Data on First Launch

**ID:**

C3-F2

**Name:**

Seed Data on First Launch

**Short description:**

Provide examples only when no snapshot exists.

**Inputs:**

Missing snapshot path and application seed list.

**Preconditions:**

The data directory is writable.

**Rules / steps:**

1. Seed only when the snapshot file is absent.
2. Save generated rows immediately.
3. Never merge seeds into an existing snapshot.

**Outputs:**

A first-run snapshot and initial todo data.

**Acceptance criteria:**

1. A fresh workspace shows examples once.
2. Editing or deleting a sample is preserved on restart.
3. An existing empty array remains empty.

### C3-F3: Reject Malformed or Invalid Snapshots

**ID:**

C3-F3

**Name:**

Reject Malformed or Invalid Snapshots

**Short description:**

Prevent invalid persisted data from being silently replaced.

**Inputs:**

Existing snapshot contents.

**Preconditions:**

The snapshot path exists.

**Rules / steps:**

1. Parse JSON.
2. Load only a top-level array.
3. Raise an explicit startup error for malformed JSON or a non-array value.
4. Do not overwrite or reseed the invalid file.

**Outputs:**

Loaded todo state or a clear startup exception.

**Acceptance criteria:**

1. Malformed data is not converted into an empty store.
2. A top-level object or string is rejected.
3. The original file remains unchanged.

### C3-F4: Present Todos in a Stable Order

**ID:**

C3-F4

**Name:**

Present Todos in a Stable Order

**Short description:**

Return the list in deterministic status and priority order.

**Inputs:**

Stored todos.

**Preconditions:**

The store is initialized.

**Rules / steps:**

1. Sort open todos before completed todos.
2. Rank priority high, medium, low.
3. Sort dated todos ascending.
4. Place missing due dates last.
5. Break exact ties by descending ID.

**Outputs:**

Stable todos array.

**Acceptance criteria:**

1. Repeated list requests without mutation produce the same order.
2. Mutating one todo changes only values affected by the documented sort rules.

### C3-F5: Report Loading and Server Errors

**ID:**

C3-F5

**Name:**

Report Loading and Server Errors

**Short description:**

Make initial network state and server failure visible.

**Inputs:**

Initial and subsequent /api/todos requests.

**Preconditions:**

React is mounted.

**Rules / steps:**

1. Show loading until the initial request resolves.
2. On failure, show a dismissible or retryable error state.
3. Do not present stale data as successful loaded data.
4. On success, render the loaded todos.

**Outputs:**

Loading, error, or loaded UI.

**Acceptance criteria:**

1. An unavailable API never leaves an indefinite loading indicator.
2. An unavailable API never presents a misleading empty list as success.
3. A successful retry returns to the normal todo view.
