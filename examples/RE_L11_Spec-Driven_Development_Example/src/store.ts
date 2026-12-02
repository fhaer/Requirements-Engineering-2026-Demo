import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { TodoDTO, TodoDraft, TodoListResponse } from "./contracts";

function nowIso(): string {
  return new Date().toISOString();
}

export class TodoStore {
  private todos: TodoDTO[] = [];
  private nextId = 1;

  constructor(private readonly filePath?: string, seed: TodoDraft[] = []) {
    if (filePath && existsSync(filePath)) {
      const saved = JSON.parse(readFileSync(filePath, "utf8")) as TodoDTO[];
      if (!Array.isArray(saved)) throw new Error("Todo data file must be an array.");
      this.todos = saved;
      this.nextId = saved.reduce((max, todo) => Math.max(max, todo.id + 1), 1);
    } else {
      for (const draft of seed) this.todos.push(this.makeTodo(draft));
      this.save();
    }
  }

  private makeTodo(draft: TodoDraft): TodoDTO {
    return {
      id: this.nextId++,
      ...draft,
      notes: draft.notes.trim(),
      title: draft.title.trim(),
      completed: false,
      starred: false,
      createdAt: nowIso(),
      completedAt: null,
    };
  }

  private save(): void {
    if (!this.filePath) return;
    mkdirSync(path.dirname(this.filePath), { recursive: true });
    const temporaryFile = `${this.filePath}.tmp`;
    writeFileSync(temporaryFile, JSON.stringify(this.todos, null, 2) + "\n", "utf8");
    renameSync(temporaryFile, this.filePath);
  }

  list(): TodoListResponse {
    const open = this.todos.filter(todo => !todo.completed);
    const completed = this.todos.filter(todo => todo.completed);
    const priorityRank = { high: 0, medium: 1, low: 2 };
    const focus = [...open].sort((a, b) =>
      Number(b.starred) - Number(a.starred) ||
      priorityRank[a.priority] - priorityRank[b.priority] ||
      (a.dueDate || "9999-12-31").localeCompare(b.dueDate || "9999-12-31") ||
      b.id - a.id,
    )[0];

    return {
      todos: [...this.todos].sort((a, b) =>
        Number(a.completed) - Number(b.completed) ||
        priorityRank[a.priority] - priorityRank[b.priority] ||
        (a.dueDate || "9999-12-31").localeCompare(b.dueDate || "9999-12-31") ||
        b.id - a.id,
      ),
      summary: {
        count: this.todos.length,
        open: open.length,
        completed: completed.length,
        focusId: focus?.id ?? null,
      },
    };
  }

  create(draft: TodoDraft): TodoDTO {
    const todo = this.makeTodo(draft);
    this.todos.push(todo);
    this.save();
    return { ...todo };
  }

  update(id: number, draft: TodoDraft): TodoDTO | undefined {
    const index = this.todos.findIndex(todo => todo.id === id);
    if (index < 0) return undefined;
    this.todos[index] = {
      ...this.todos[index],
      ...draft,
      title: draft.title.trim(),
      notes: draft.notes.trim(),
    };
    this.save();
    return { ...this.todos[index] };
  }

  setCompleted(id: number, completed: boolean): TodoDTO | undefined {
    const todo = this.todos.find(item => item.id === id);
    if (!todo) return undefined;
    todo.completed = completed;
    todo.completedAt = completed ? nowIso() : null;
    this.save();
    return { ...todo };
  }

  toggleStar(id: number): TodoDTO | undefined {
    const todo = this.todos.find(item => item.id === id);
    if (!todo || todo.completed) return undefined;
    todo.starred = !todo.starred;
    this.save();
    return { ...todo };
  }

  remove(id: number): boolean {
    const index = this.todos.findIndex(todo => todo.id === id);
    if (index < 0) return false;
    this.todos.splice(index, 1);
    this.save();
    return true;
  }
}
