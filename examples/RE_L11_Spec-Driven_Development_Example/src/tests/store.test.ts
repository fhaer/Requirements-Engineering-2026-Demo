import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { TodoStore } from "../store";
import type { TodoDraft } from "../contracts";

const outline: TodoDraft = {
  title: "Prepare project outline",
  notes: "Make it concise.",
  category: "Work",
  priority: "high",
  dueDate: "2026-11-25",
};

test("TodoStore creates, updates, completes, stars, and removes a todo", () => {
  const store = new TodoStore();
  const todo = store.create(outline);
  assert.equal(todo.completed, false);
  assert.equal(store.toggleStar(todo.id)?.starred, true);
  assert.equal(store.setCompleted(todo.id, true)?.completed, true);
  assert.equal(store.toggleStar(todo.id), undefined);
  assert.equal(store.setCompleted(todo.id, false)?.completed, false);
  assert.equal(store.toggleStar(todo.id)?.starred, false);
  assert.equal(store.update(todo.id, { ...outline, title: "  Refined outline  " })?.title, "Refined outline");
  assert.equal(store.remove(todo.id), true);
  assert.equal(store.list().summary.count, 0);
});

test("TodoStore selects a focus and persists deletions across restarts", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "tempo-test-"));
  const file = path.join(dir, "todos.json");
  try {
    const first = new TodoStore(file, [outline]);
    const secondDraft = { ...outline, title: "Call the team", priority: "medium" as const };
    const second = first.create(secondDraft);
    assert.equal(first.toggleStar(second.id)?.starred, true);
    assert.equal(first.list().summary.focusId, second.id);
    assert.equal(first.list().todos[0].title, "Prepare project outline");
    assert.equal(new TodoStore(file, [outline]).list().todos.length, 2);
    assert.equal(JSON.parse(readFileSync(file, "utf8")).length, 2);
    for (const todo of first.list().todos) first.remove(todo.id);
    assert.equal(new TodoStore(file, [outline]).list().todos.length, 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("TodoStore distinguishes missing, empty, malformed, and non-array snapshots", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "tempo-startup-test-"));
  const missing = path.join(dir, "missing.json");
  const empty = path.join(dir, "empty.json");
  const malformed = path.join(dir, "malformed.json");
  const nonArray = path.join(dir, "non-array.json");
  try {
    const seeded = new TodoStore(missing, [outline]);
    assert.equal(seeded.list().summary.count, 1);
    assert.equal(JSON.parse(readFileSync(missing, "utf8")).length, 1);

    writeFileSync(empty, "[]\n", "utf8");
    assert.equal(new TodoStore(empty, [outline]).list().summary.count, 0);

    writeFileSync(malformed, "{", "utf8");
    assert.throws(() => new TodoStore(malformed, [outline]), SyntaxError);

    writeFileSync(nonArray, "{\"todos\":[]}\n", "utf8");
    assert.throws(
      () => new TodoStore(nonArray, [outline]),
      /Todo data file must be an array/,
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
