export const CATEGORIES = ["Work", "Personal", "Health", "Learning", "Errands"] as const;
export const PRIORITIES = ["low", "medium", "high"] as const;

export type Category = (typeof CATEGORIES)[number];
export type Priority = (typeof PRIORITIES)[number];

export interface TodoDTO {
  id: number;
  title: string;
  notes: string;
  category: Category;
  priority: Priority;
  dueDate: string;
  completed: boolean;
  starred: boolean;
  createdAt: string;
  completedAt: string | null;
}

export interface TodoDraft {
  title: string;
  notes: string;
  category: Category;
  priority: Priority;
  dueDate: string;
}

export interface TodoListResponse {
  todos: TodoDTO[];
  summary: {
    count: number;
    open: number;
    completed: number;
    focusId: number | null;
  };
}
