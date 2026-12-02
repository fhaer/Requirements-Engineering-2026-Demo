import express, { type ErrorRequestHandler } from "express";
import { existsSync } from "node:fs";
import path from "node:path";
import { CATEGORIES, PRIORITIES, type TodoDraft } from "./contracts";
import { TodoStore } from "./store";

class ClientError extends Error {}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function parseDraft(raw: unknown): TodoDraft {
  if (!isRecord(raw)) throw new ClientError("Expected a JSON object.");
  const { title, notes = "", category, priority, dueDate = "" } = raw;

  if (typeof title !== "string" || !title.trim() || title.trim().length > 100) {
    throw new ClientError("Title must be 1–100 characters.");
  }
  if (typeof notes !== "string" || notes.length > 500) {
    throw new ClientError("Notes must be 500 characters or fewer.");
  }
  if (typeof category !== "string" ||
      !CATEGORIES.includes(category as (typeof CATEGORIES)[number])) {
    throw new ClientError("Choose a valid category.");
  }
  if (typeof priority !== "string" ||
      !PRIORITIES.includes(priority as (typeof PRIORITIES)[number])) {
    throw new ClientError("Choose a valid priority.");
  }
  if (typeof dueDate !== "string" ||
      (dueDate !== "" && (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate) ||
        Number.isNaN(Date.parse(`${dueDate}T00:00:00Z`)) ||
        new Date(`${dueDate}T00:00:00Z`).toISOString().slice(0, 10) !== dueDate))) {
    throw new ClientError("Choose a valid due date (YYYY-MM-DD).");
  }

  return {
    title: title.trim(),
    notes: notes.trim(),
    category: category as TodoDraft["category"],
    priority: priority as TodoDraft["priority"],
    dueDate,
  };
}

function positiveId(raw: string | string[] | undefined): number {
  const id = Number(raw);
  if (typeof raw !== "string" || !/^\d+$/.test(raw) ||
      !Number.isSafeInteger(id) || id <= 0) {
    throw new ClientError("Invalid todo ID.");
  }
  return id;
}

export function createApp(store = new TodoStore()) {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "16kb" }));
  app.use("/api", (_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });

  app.get("/api/todos", (_req, res) => {
    res.json(store.list());
  });

  app.post("/api/todos", (req, res) => {
    res.status(201).json(store.create(parseDraft(req.body as unknown)));
  });

  app.put("/api/todos/:id", (req, res) => {
    const updated = store.update(positiveId(req.params.id), parseDraft(req.body as unknown));
    if (!updated) {
      res.status(404).json({ error: "Todo not found." });
      return;
    }
    res.json(updated);
  });

  app.patch("/api/todos/:id/complete", (req, res) => {
    const body: unknown = req.body;
    if (!isRecord(body) || typeof body.completed !== "boolean") {
      throw new ClientError("completed must be a boolean.");
    }
    const updated = store.setCompleted(positiveId(req.params.id), body.completed);
    if (!updated) {
      res.status(404).json({ error: "Todo not found." });
      return;
    }
    res.json(updated);
  });

  app.patch("/api/todos/:id/star", (req, res) => {
    const updated = store.toggleStar(positiveId(req.params.id));
    if (!updated) {
      res.status(404).json({ error: "Todo not found." });
      return;
    }
    res.json(updated);
  });

  app.delete("/api/todos/:id", (req, res) => {
    if (!store.remove(positiveId(req.params.id))) {
      res.status(404).json({ error: "Todo not found." });
      return;
    }
    res.sendStatus(204);
  });

  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found." });
  });

  const site = path.resolve(__dirname, "../web/dist");
  if (existsSync(site)) {
    app.use(express.static(site));
    app.get("/", (_req, res) => res.sendFile(path.join(site, "index.html")));
  }

  const handleErrors: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
    if (error instanceof ClientError) {
      res.status(400).json({ error: error.message });
      return;
    }
    if (isRecord(error) && error.type === "entity.parse.failed") {
      res.status(400).json({ error: "Malformed JSON." });
      return;
    }
    if (isRecord(error) && error.type === "entity.too.large") {
      res.status(413).json({ error: "Request body is too large." });
      return;
    }
    console.error(error);
    res.status(500).json({ error: "Unexpected server error." });
  };
  app.use(handleErrors);

  return app;
}
