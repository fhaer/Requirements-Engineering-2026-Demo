# Tempo Todo Manager

Tempo is a small, elegant todo manager built as a self-contained Assignment 2
preparation example. It uses the React 19 + Vite + Express 5 + TypeScript stack
shown by the third example in `../examples/`.

## Features

- Create, edit, complete, reopen, star, and delete todos
- Search and filter by status and category
- Server-selected **Next action** based on star, priority, and due date
- Optional notes, category, priority, and due date
- CSV export of the currently visible todos
- Local JSON persistence and a calm responsive interface

## Requirements and specifications

The project follows specification-driven development:

- `specs/system-overview.md`
- `specs/requirements/fr-todo-management.md`
- `specs/requirements/nfr-quality.md`
- `specs/design.md`
- `specs/task-planning.md`
- `specs/traceability.md`
- `tests/e2e-smoke.md`

The specification package follows the level demonstrated by the Group G
requirements example: document metadata and change control, user personas,
linked usage scenarios, full functional requirement cards, categorized
non-functional requirements with measurable acceptance criteria, information
flow/use-case/architecture/domain-model views, and traceability to evidence.

The detailed scope contains exactly 15 functional requirements in three
categories and nine non-functional requirements in three categories, satisfying
the Assignment 1 baseline of at least 15 FRs in three categories and at least
five NFRs in two or more categories.

No Assignment 1 artifacts or PDF files were available in this repository. The
requirement set in `specs/requirements/` is an independent preparation example,
not a mapping to any submitted group scenario.

## Markdown presentation convention

Project Markdown is intended to remain readable in raw text and rendered preview:

- Requirements use stable headings and plain `ID`, `Name`, `Description`,
  `Inputs`, `Preconditions`, `Rules / steps`, `Outputs`, and acceptance fields.
- Requirement fields place the label and value on separate blocks:

  ```text
  **Name:**

  Create a Todo
  ```

- Tables are avoided because their source form is difficult to scan in editors.
- Headings use ATX `#` syntax with surrounding blank lines.
- Lists use short items and numbered acceptance criteria.
- Inline code marks API paths, field names, HTTP statuses, and file names.
- Sections are kept moderately short and wrapped at natural prose boundaries.

## Prerequisites

- Node.js 22.12 or newer
- npm

## Install

```bash
cd preparation
npm install
```

## Run in development

```bash
npm run dev
```

- Web: `http://127.0.0.1:5173`
- API: `http://127.0.0.1:3000/api/todos`

Vite proxies `/api` requests to Express.

## Test and build

```bash
npm test
npm run build
npm start
```

`npm test` compiles server-side TypeScript and runs Node store/API tests.
`npm run build` type-checks the browser, builds Vite assets, and compiles Express.
`npm start` serves the built app and API from port 3000.

## Usage

1. Open Tempo.
2. Create a todo with a concrete title and optional details.
3. Use the star action to mark the best next action.
4. Search or filter by status/category.
5. Complete or reopen tasks as work changes.
6. Edit or delete tasks through their row actions.
7. Export the current view as CSV.

## Repository structure

```text
preparation/
├── src/
│   ├── api.ts              # Express routes and runtime validation
│   ├── contracts.ts        # Shared transport types
│   ├── seed.ts             # First-run demo tasks
│   ├── server.ts           # Application entry point
│   ├── store.ts            # In-memory model and JSON persistence
│   └── tests/              # Store and HTTP integration tests
├── web/src/
│   ├── App.tsx             # UI state and workflows
│   ├── TodoDialogs.tsx     # Create/edit/delete dialogs
│   ├── api.ts              # Typed browser HTTP boundary
│   ├── exportCsv.ts        # CSV export
│   └── style.css           # Responsive visual system
├── specs/
├── tests/
└── data/todos.json         # Runtime local snapshot
```

## API

- **GET `/api/todos`**: list todos and summary.
- **POST `/api/todos`**: create todo.
- **PUT `/api/todos/:id`**: replace editable todo fields.
- **PATCH `/api/todos/:id/complete`**: complete or reopen todo.
- **PATCH `/api/todos/:id/star`**: toggle starred state for an open todo.
- **DELETE `/api/todos/:id`**: delete todo.

## AI use declaration

Tempo and its specifications were developed with assistance from an AI coding
agent using the Copilot SDK in VS Code. The AI used repository examples and the
SDD instructions summarized for this session to generate the initial structure,
requirements, implementation, tests, and documentation. The project retained
stable requirement IDs and reviewed traceability; generated code and behavior
were checked through local build and test commands. The same information,
including this declaration, should be included in the final submission README
and presentation.
