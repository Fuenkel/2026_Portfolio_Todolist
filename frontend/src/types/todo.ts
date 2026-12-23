export type TodoStatusFilter = "all" | "active" | "done";
export interface User {
  id: number;
  loginId: string;
  name: string;
  phone?: string | null;
}

export interface Todo {
  id: number;
  title: string;
  category: string;
  dueTime: string | null;
  isDone: boolean;
  calenderId: number;
  userId: number;
}

export interface TodoSummary {
  total: number;
  completed: number;
  remaining: number;
}

export interface TodoListResponse {
  date: string;
  todos: Todo[];
  summary: TodoSummary;
}
