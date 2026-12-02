import { test } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { createApp } from "../api";
import { TodoStore } from "../store";

test("Express API supports todo CRUD, completion, starring, and validation", async () => {
  const server = createApp(new TodoStore()).listen(0);
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const call = (url: string, method = "GET", body?: unknown) => fetch(base + url, {
    method,
    ...(body === undefined ? {} : {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  });
  try {
    let result = await call("/api/todos", "POST", {
      title: "Ship demo",
      notes: "Run the final checks.",
      category: "Work",
      priority: "high",
      dueDate: "2026-11-26",
    });
    assert.equal(result.status, 201);
    const created = await result.json() as { id: number; title: string };

    result = await call(`/api/todos/${created.id}/star`, "PATCH");
    assert.equal((await result.json() as { starred: boolean }).starred, true);

    result = await call(`/api/todos/${created.id}/complete`, "PATCH", { completed: true });
    assert.equal((await result.json() as { completed: boolean }).completed, true);
    assert.equal((await call(`/api/todos/${created.id}/star`, "PATCH")).status, 404);

    result = await call(`/api/todos/${created.id}`, "PUT", {
      title: "Ship polished demo",
      notes: "Updated notes",
      category: "Work",
      priority: "medium",
      dueDate: "",
    });
    assert.equal((await result.json() as { title: string }).title, "Ship polished demo");

    result = await call("/api/todos");
    const list = await result.json() as { summary: { count: number; completed: number } };
    assert.equal(list.summary.count, 1);
    assert.equal(list.summary.completed, 1);

    result = await call("/api/todos", "POST", { title: "", category: "Work", priority: "high" });
    assert.equal(result.status, 400);

    result = await call("/api/todos", "POST", {
      title: "Oversize",
      notes: "x".repeat(17000),
      category: "Work",
      priority: "low",
      dueDate: "",
    });
    assert.equal(result.status, 413);

    result = await fetch(`${base}/api/todos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{",
    });
    assert.equal(result.status, 400);

    const invalidDrafts = [
      { title: "x".repeat(101), notes: "", category: "Work", priority: "low", dueDate: "" },
      { title: "Notes", notes: "x".repeat(501), category: "Work", priority: "low", dueDate: "" },
      { title: "Category", notes: "", category: "Unknown", priority: "low", dueDate: "" },
      { title: "Priority", notes: "", category: "Work", priority: "urgent", dueDate: "" },
      { title: "Date", notes: "", category: "Work", priority: "low", dueDate: "2026-02-30" },
    ];
    for (const draft of invalidDrafts) {
      result = await call("/api/todos", "POST", draft);
      assert.equal(result.status, 400);
    }

    assert.equal((await call("/api/todos/0/complete", "PATCH", { completed: true })).status, 400);
    assert.equal((await call(`/api/todos/${created.id}/complete`, "PATCH", { completed: "yes" })).status, 400);

    assert.equal((await call(`/api/todos/${created.id}`, "DELETE")).status, 204);
    assert.equal((await call(`/api/todos/${created.id}`, "DELETE")).status, 404);
  } finally {
    await new Promise<void>((resolve, reject) => server.close(err => err ? reject(err) : resolve()));
  }
});

test("Express list endpoint has P95 latency at or below 250 ms locally", async () => {
  const seed = Array.from({ length: 500 }, (_, index) => ({
    title: `Seed todo ${index + 1}`,
    notes: "",
    category: "Work" as const,
    priority: "medium" as const,
    dueDate: "",
  }));
  const server = createApp(new TodoStore(undefined, seed)).listen(0);
  const address = server.address() as AddressInfo;
  const url = `http://127.0.0.1:${address.port}/api/todos`;
  try {
    const durations: number[] = [];
    await Promise.all(Array.from({ length: 100 }, async () => {
      const start = performance.now();
      const response = await fetch(url);
      await response.arrayBuffer();
      durations.push(performance.now() - start);
    }));
    durations.sort((a, b) => a - b);
    const p95 = durations[Math.floor(durations.length * 0.95) - 1];
    assert.ok(p95 <= 250, `P95 was ${p95.toFixed(2)} ms`);
  } finally {
    await new Promise<void>((resolve, reject) => server.close(err => err ? reject(err) : resolve()));
  }
});

test("Express create mutations have P95 latency at or below 250 ms locally", async () => {
  const seed = Array.from({ length: 500 }, (_, index) => ({
    title: `Seed todo ${index + 1}`,
    notes: "",
    category: "Work" as const,
    priority: "medium" as const,
    dueDate: "",
  }));
  const server = createApp(new TodoStore(undefined, seed)).listen(0);
  const address = server.address() as AddressInfo;
  const url = `http://127.0.0.1:${address.port}/api/todos`;
  try {
    const durations: number[] = [];
    for (let index = 0; index < 100; index++) {
      const start = performance.now();
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `Latency todo ${index}`,
          notes: "",
          category: "Work",
          priority: "medium",
          dueDate: "",
        }),
      });
      await response.arrayBuffer();
      assert.equal(response.status, 201);
      durations.push(performance.now() - start);
    }
    durations.sort((a, b) => a - b);
    const p95 = durations[Math.floor(durations.length * 0.95) - 1];
    assert.ok(p95 <= 250, `Mutation P95 was ${p95.toFixed(2)} ms`);
  } finally {
    await new Promise<void>((resolve, reject) => server.close(err => err ? reject(err) : resolve()));
  }
});
