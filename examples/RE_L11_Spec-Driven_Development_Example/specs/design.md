# Design

## 1. Architecture

```mermaid
flowchart LR
  subgraph Tier1["Presentation tier"]
    React[React UI]
    BrowserAPI[Typed browser API]
  end
  subgraph Tier2["Application tier"]
    Express[Express routes]
    Validation[Runtime validation]
    Store[TodoStore / focus logic]
  end
  subgraph Tier3["Data tier"]
    JSON[(data/todos.json)]
  end
  React --> BrowserAPI
  BrowserAPI -->|JSON over /api/todos| Express
  Express --> Validation
  Validation --> Store
  Store -->|Atomic read/write| JSON
  JSON --> Store
  Store --> Express
  Express --> BrowserAPI
  BrowserAPI --> React
```

The three tiers have separate responsibilities:

1. React presents task state and derives status/category/text views.
2. Express validates HTTP requests and exposes application routes.
3. TodoStore owns in-memory state and persists the JSON snapshot.

The browser and server share `src/contracts.ts`, but only plain DTO/draft
shapes cross the HTTP boundary.

## 2. Conceptual Domain Model

```mermaid
classDiagram
  class Todo {
    +number id
    +string title
    +string notes
    +Category category
    +Priority priority
    +string dueDate
    +boolean completed
    +boolean starred
    +string createdAt
    +string|null completedAt
  }
  class TodoDraft {
    +string title
    +string notes
    +Category category
    +Priority priority
    +string dueDate
  }
  class TodoStore {
    +Todo[] todos
    +number nextId
    +list() TodoListResponse
    +create(TodoDraft) Todo
    +update(number, TodoDraft) Todo
    +setCompleted(number, boolean) Todo
    +toggleStar(number) Todo
    +remove(number) boolean
  }
  class TodoListResponse {
    +Todo[] todos
    +TodoSummary summary
  }
  class TodoSummary {
    +number count
    +number open
    +number completed
    +number|null focusId
  }
  TodoStore "1" *-- "0..*" Todo
  TodoStore --> TodoDraft : creates or replaces
  TodoStore --> TodoListResponse : returns
  TodoListResponse *-- TodoSummary
```

## Components

### TodoStore

Owns the in-memory todo collection, next-action selection, mutations, and
JSON-file persistence.

### createApp()

Owns Express middleware, route registration, runtime request validation,
controlled HTTP errors, and static-site serving.

### App

Owns server-data loading, status/search/category state, dialogs, mutation
orchestration, notifications, and the derived visible todo list.

### TodoModal

Owns the controlled create/edit form and translates form state into `TodoDraft`.

### Browser API

Owns typed `fetch()` operations and converts non-success HTTP responses into
user-visible errors.

## Data model

```ts
interface TodoDTO {
  id: number;
  title: string;
  notes: string;
  category: "Work" | "Personal" | "Health" | "Learning" | "Errands";
  priority: "low" | "medium" | "high";
  dueDate: string;
  completed: boolean;
  starred: boolean;
  createdAt: string;
  completedAt: string | null;
}
```

`TodoDraft` excludes server-generated fields and is used for create and update.

## HTTP contract

- **GET `/api/todos`**
  - Action: list todos and summary.
  - Success: `200` with `TodoListResponse`.
- **POST `/api/todos`**
  - Action: create todo.
  - Success: `201` with `TodoDTO`.
  - Client errors: `400` for invalid draft; `413` for an oversized body.
- **PUT `/api/todos/:id`**
  - Action: replace editable fields.
  - Success: `200` with `TodoDTO`.
  - Errors: `400` for invalid data or ID; `404` for unknown todo.
- **PATCH `/api/todos/:id/complete`**
  - Action: set completion state.
  - Success: `200` with `TodoDTO`.
  - Errors: `400` for invalid data or ID; `404` for unknown todo.
- **PATCH `/api/todos/:id/star`**
  - Action: toggle a starred open todo.
  - Success: `200` with `TodoDTO`.
  - Errors: `400` for invalid ID; `404` for unknown/completed todo.
- **DELETE `/api/todos/:id`**
  - Action: delete todo.
  - Success: `204` with no response body.
  - Errors: `400` for invalid ID; `404` for unknown todo.

## Mutation Sequence

```mermaid
sequenceDiagram
  actor User
  participant React
  participant API as Browser API
  participant Express
  participant Store as TodoStore
  participant JSON as JSON snapshot

  User->>React: Submit create/edit/action
  React->>API: Typed mutation call
  API->>Express: HTTP JSON request
  Express->>Express: Runtime validation
  Express->>Store: Valid TodoDraft or ID/action
  Store->>Store: Update in-memory state
  Store->>JSON: Write temporary file and rename
  Store-->>Express: TodoDTO or 404
  Express-->>API: HTTP JSON response
  API-->>React: Promise resolves
  React->>API: Reload GET /api/todos
  API->>Express: GET /api/todos
  Express->>Store: list()
  Store-->>Express: TodoListResponse
  Express-->>React: Authoritative JSON state
  React-->>User: Updated view and notice
```

## Validation

`parseDraft()` accepts `unknown`, checks object shape and constrained string
values, trims text, and produces `TodoDraft`. Numeric ID parameters are
validated as positive safe integers.

## Persistence

The store loads `data/todos.json` if it exists. Mutations update memory and
atomically rename a temporary JSON file over the snapshot. The file is a local
single-user convenience, not a concurrent database. Empty persisted arrays
remain empty instead of restoring seed data.

## Focus algorithm

1. Exclude completed todos.
2. Prefer starred todos.
3. Prefer high, medium, then low priority.
4. Prefer the earliest valid due date.
5. Break remaining ties by newest ID.

## UI behavior

Status and category filters are derived in React. Mutations call Express and
then reload authoritative data. The create/edit dialog uses controlled fields;
delete requires confirmation. Icon-only star/edit/delete controls have labels.

## Error behavior

The browser shows controlled server errors in a dismissible toast. Expected
client errors use HTTP `400`; missing resources use `404`; malformed JSON,
payload overflow, and internal errors are handled without exposing internals.

## Traceability-oriented design decisions

- Stable transport names in `src/contracts.ts` support C1-F1–C3-F5.
- `parseDraft()` is the runtime trust boundary for C2-NF1.
- `TodoStore.save()` implements C3-F1 and C3-NF4.
- React filter derivation implements C2-F1 without duplicate server state.
- Server `focusId` calculation implements C2-F2 consistently for every client.
- Seed initialization implements C3-F2.
- Malformed snapshot rejection implements C3-F3.
- Stable list ordering implements C3-F4.
