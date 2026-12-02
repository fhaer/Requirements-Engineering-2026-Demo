import type { TodoDraft } from "./contracts";

export const examples: TodoDraft[] = [
  { title: "Prepare project outline", notes: "Turn the rough brief into a crisp one-page plan.", category: "Work", priority: "high", dueDate: "2026-11-25" },
  { title: "Book a dentist visit", notes: "Use the morning slot if possible.", category: "Health", priority: "medium", dueDate: "2026-11-27" },
  { title: "Read chapter five", notes: "Capture three useful ideas.", category: "Learning", priority: "low", dueDate: "" },
];
