import type { TodoDTO } from "../../src/contracts";

export function exportCsv(todos: TodoDTO[]): void {
  const escape = (value: string) => `"${value.replaceAll('"', '""')}"`;
  const rows = [
    ["Title", "Notes", "Category", "Priority", "Due date", "Completed"],
    ...todos.map(todo => [
      todo.title,
      todo.notes,
      todo.category,
      todo.priority,
      todo.dueDate,
      todo.completed ? "Yes" : "No",
    ]),
  ];
  const csv = rows.map(row => row.map(escape).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "tempo-todos.csv";
  link.click();
  URL.revokeObjectURL(url);
}
