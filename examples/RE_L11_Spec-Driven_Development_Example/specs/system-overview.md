# System Requirements

**Project name:** Tempo Todo Manager

- **Classification:** Unclassified
- **Status:** In progress
- **Program name:** Tempo
- **Project number:** N/A
- **Project manager:** Development exercise author
- **Version:** 1.0
- **Date:** 24 November 2026
- **Project sponsor:** Requirements Engineering course
- **Author(s):** AI-assisted development team
- **Distribution:** Project team members and course lecturer

## Description

Tempo is a compact, local-first todo management system for an individual user.
It combines a React presentation tier, an Express application tier, and a
JSON-file data tier. The system helps a user capture tasks, organize effort,
select a next action, complete or reopen work, and retain a local task history.

This document is a self-contained Assignment 2 preparation specification for
the third-example React/TypeScript stack. It is not presented as the final
requirements of an external group project. Stable requirement IDs and
acceptance criteria are retained for implementation and validation.

## List of changes

### Version 0.1 – 24 November 2026

- **Change:** Created the initial demo structure and implementation.
- **Author:** AI-assisted author

### Version 0.2 – 24 November 2026

- **Change:** Added requirements, design, task planning, tests, and traceability.
- **Author:** AI-assisted author

### Version 1.0 – 24 November 2026

- **Change:** Completed scope review, detailed requirement fields, measurable
  NFR categories, architecture, and redesign trace.
- **Author:** AI-assisted author

## 1. Project Goal

The goal of Tempo is to make task capture and next-action selection clear,
predictable, and low-friction. Users should be able to record a task quickly,
then inspect, edit, filter, prioritize, complete, or remove it without losing
work between sessions.

The system addresses the fragmentation of simple task lists by combining:

- task title, notes, category, priority, and due date;
- status and category views;
- starred next-action selection;
- local persistence;
- CSV export for a visible task set.

Tempo deliberately excludes accounts, synchronization, notifications,
recurring tasks, and a database in this demo scope. These boundaries keep the
application small while preserving an architecture that could be extended.

## 2. Users and Scenarios

### 2.1. Personas

**Persona 1 - Maya, a university student**

Maya is 21 and manages coursework, personal appointments, and study goals.
She has moderate technical experience and uses a laptop and phone. She wants
to capture tasks quickly and identify one realistic next step rather than
maintaining a long undifferentiated list.

**Needs:** fast capture, priority, due dates, search, and local persistence.

**Persona 2 - Leo, a freelance software developer**

Leo is 29 and moves between client projects and administrative tasks. He uses
task lists throughout the day but needs a compact view that can separate
work and personal responsibilities.

**Needs:** categories, editing, completion/reopening, and CSV export.

**Persona 3 - A Requirements Engineering reviewer**

The reviewer inspects whether requirements are complete, unambiguous,
traceable, and implemented consistently. The reviewer does not create or
maintain todos but expects clear scenarios, acceptance evidence, and a list
of deviations.

**Needs:** stable IDs, scenario links, measurable quality criteria,
implementation evidence, test evidence, and deferred work.

### 2.2. Scenarios

**Scenario 1 - Capturing a task (Maya)**

Maya opens Tempo, creates a study task, and assigns it a category, priority,
and due date. The system validates the fields, saves it, refreshes the open
list, and displays a success confirmation.

Related requirements: C1-F1, C1-F2, C2-F1, C1-NF1.

**Scenario 2 - Selecting the next action (Maya)**

Maya marks a high-priority task as starred. Tempo places it first in focus
selection and displays it in the Next action card. If the task is completed,
the focus algorithm chooses the next open candidate.

Related requirements: C1-F4, C2-F2.

**Scenario 3 - Organizing work (Leo)**

Leo filters by Work and searches for a project name. The visible set changes
without an additional server request. Leo edits a task and exports the
filtered rows to CSV.

Related requirements: C1-F3, C2-F1, C2-F5.

**Scenario 4 - Correcting task status (Leo)**

Leo completes a task by mistake and then reopens it from the Completed view.
Tempo updates completion and timestamp fields and restores the todo to open
status.

Related requirements: C1-F4.

**Scenario 5 - Removing a task (Maya)**

Maya selects Delete. Tempo asks for confirmation before issuing the mutation.
The todo is removed and remains absent after a restart.

Related requirements: C1-F5, C3-F1.

**Scenario 6 - Restarting the application (Leo)**

Leo closes Tempo and starts it again. The system reloads existing tasks and
summary counts from the JSON snapshot. An intentionally deleted final task
does not reappear.

Related requirements: C1-F2, C3-F1, C2-NF2.

**Scenario 7 - Handling invalid input (Reviewer)**

A malformed request is sent to the API or a form is submitted with invalid
fields. The system rejects the request with a controlled error and does not
modify the store.

Related requirements: C1-F1, C1-F3, C2-NF1.

## 3. System Overview

### 3.1. Information Flow Diagram

```mermaid
flowchart LR
  User[User] -->|Create/edit/filter| Browser[React presentation]
  Reviewer[Reviewer] -->|Test and inspect| Browser
  Browser -->|JSON/HTTP| API[Express application]
  API -->|Validated TodoDraft| Store[TodoStore]
  Store <-->|Read/write JSON snapshot| File[(data/todos.json)]
  Store -->|TodoDTO and summary| API
  API -->|JSON response| Browser
  Browser -->|Rendered todo views| User
```

The browser owns rendering and derived UI filtering. It does not access the
file system. The Express application owns route handling and HTTP validation.
The TodoStore owns domain state and persistence. The JSON file is the local
data boundary.

### 3.2. Use Case Diagram

```mermaid
flowchart LR
  User((Individual user))
  Reviewer((Reviewer))
  subgraph Tempo["Tempo Todo Manager"]
    UC1[Create todo]
    UC2[Edit todo]
    UC3[Complete or reopen todo]
    UC4[Delete todo]
    UC5[Search and filter todos]
    UC6[Star next action]
    UC7[Export visible todos]
    UC8[Load persisted todos]
    UC9[Verify behavior]
  end
  User --> UC1
  User --> UC2
  User --> UC3
  User --> UC4
  User --> UC5
  User --> UC6
  User --> UC7
  UC8 --> UC1
  User --> UC8
  Reviewer --> UC9
```

The use case model intentionally includes one external actor, the individual
user, plus a reviewer actor for validation. Authentication is out of scope.

## 4. Scope

### 4.1. Scope baseline

The scoped release is the minimum complete todo management system needed to
demonstrate a browser UI, a server component, persistent state, and
specification-driven development. The scope is not a mapping of an external
A1 system and does not claim to reproduce the example hospital specification.

Priority classification:

- **Must – Task lifecycle:** Create, retrieve, edit, complete/reopen, and delete tasks.
- **Must – Organization:** Search and filter by status/category/text and select
  the next action.
- **Must – Persistence:** Keep a local JSON snapshot across restarts with
  controlled recovery.
- **Must – Quality:** Validate HTTP input, provide a responsive interface,
  build reproducibly, and meet local response limits.
- **Should – Export:** Export the currently displayed todos as CSV.
- **Could – Evidence:** Expand automated P95 and CI reporting.
- **Won't – Accounts/authentication:** No login or multi-user isolation.
- **Won't – Synchronization:** No server/cloud/device synchronization.
- **Won't – Scheduling:** No recurrence, reminders, or notification delivery.
- **Won't – Operations:** No clustering, HA target, or production monitoring.

### 4.2. Functional category boundaries

Functional category boundaries:

- **1. Todo Lifecycle — C1-F1 through C1-F5**
  - Release rule: every must-have lifecycle requirement is implemented and tested.
- **2. Organization and Views — C2-F1 through C2-F5**
  - Release rule: search/filter, next action, starring, reset, and export are
    implemented consistently.
- **3. Persistence and Reliability — C3-F1 through C3-F5**
  - Release rule: persistence, seeding, recovery, stable ordering, and network
    feedback are implemented consistently.

### 4.3. Non-functional category boundaries

There are exactly three NFR categories:

- **1. Usability and Accessibility — C1-NF1 through C1-NF2**
  - Release rule: layout and control names are verified at defined widths.
- **2. Security and Data Integrity — C2-NF1 through C2-NF3**
  - Release rule: untrusted HTTP and persisted state cannot create invalid mutations.
- **3. Performance, Reliability and Maintainability — C3-NF1 through C3-NF4**
  - Release rule: P95, feedback, build, and persistence behavior are measured or
    visibly implemented.

### 4.4. Scope assumptions

- Tempo is operated by one local user at one local server.
- The data file is not shared by two running server processes.
- Seed tasks are used only when no persisted snapshot exists.
- Categories and priorities are fixed application enums.
- Browser filtering is accepted as a derived view of server-authoritative state.
- CSV export is a local download and is not uploaded anywhere.
- A production database, encryption, authentication, and access-control system
  are not required for this preparation release.

### Included

- create, list, edit, complete, reopen, star, and delete todos;
- search and status/category filtering;
- server-selected Next action;
- JSON persistence and controlled restart behavior;
- CSV export of the current visible view;
- responsive and keyboard-operable UI;
- unit, integration, build, and local latency tests.

### Deferred

- user accounts and multi-user data isolation;
- server or cloud synchronization;
- reminders and recurring schedules;
- relational database migration;
- concurrent multi-process writers;
- automated production availability monitoring.

## 5. Detailed Requirements

The detailed functional and non-functional requirements are maintained in:

- [Functional requirements](requirements/fr-todo-management.md)
- [Non-functional requirements](requirements/nfr-quality.md)

Their IDs are stable and linked to implementation and test evidence in
[traceability](traceability.md).
