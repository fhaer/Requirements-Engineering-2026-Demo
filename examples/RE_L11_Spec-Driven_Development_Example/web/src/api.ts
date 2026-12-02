import type { TodoDTO, TodoDraft, TodoListResponse } from "../../src/contracts";

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({})) as { error?: string };
    throw new Error(body.error ?? `Request failed (${response.status})`);
  }
  return response.status === 204 ? undefined as T : response.json() as Promise<T>;
}

export const todosApi = {
  list: () => request<TodoListResponse>("/api/todos"),
  create: (todo: TodoDraft) => request<TodoDTO>("/api/todos", {
    method: "POST",
    body: JSON.stringify(todo),
  }),
  update: (id: number, todo: TodoDraft) => request<TodoDTO>(`/api/todos/${id}`, {
    method: "PUT",
    body: JSON.stringify(todo),
  }),
  setCompleted: (id: number, completed: boolean) =>
    request<TodoDTO>(`/api/todos/${id}/complete`, {
      method: "PATCH",
      body: JSON.stringify({ completed }),
    }),
  toggleStar: (id: number) => request<TodoDTO>(`/api/todos/${id}/star`, {
    method: "PATCH",
    body: "{}",
  }),
  remove: (id: number) => request<void>(`/api/todos/${id}`, { method: "DELETE" }),
};
