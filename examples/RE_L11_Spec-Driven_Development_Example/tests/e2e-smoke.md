# End-to-End Smoke Test

## Setup

1. Run `npm run dev`.
2. Open `http://127.0.0.1:5173`.
3. Confirm the API is reachable at `http://127.0.0.1:3000/api/todos`.
4. Start from a missing or known test snapshot as specified for persistence cases.

## Main workflow

1. Confirm seed todos load and the Next action card is populated.
2. Select **New todo** and confirm the create dialog opens with labeled fields.
3. Create `Plan next demo` with category `Work`, priority `high`, and a due date.
4. Confirm the new row appears once and a success toast is visible.
5. Edit the todo and change only its title.
6. Confirm the same row remains at the same todo ID and no duplicate appears.
7. Star the todo and confirm it becomes or remains the Next action.
8. Complete the todo and confirm it leaves Today and appears in Completed.
9. Confirm the completed todo is no longer available to star.
10. Reopen the todo and confirm it returns to Today.
11. Search by title and confirm unrelated rows disappear.
12. Apply a category filter and confirm search and category compose.
13. Select **Clear filters** and confirm search/category reset without changing todos.
14. Export and confirm the CSV download contains the currently displayed todo set.

## Persistence and error cases

1. Submit a title longer than 100 characters and confirm no todo is created.
2. Submit malformed JSON or an oversize body and confirm controlled `400` or `413` responses.
3. Delete a todo only after confirming the deletion dialog.
4. Reload and confirm the deletion remains persisted.
5. Stop the API and confirm the UI shows a retryable server-error state rather
   than an indefinite loader or misleading empty list.
6. Restart the API and retry successfully.
7. Confirm a test snapshot containing `[]` remains empty after restart.
