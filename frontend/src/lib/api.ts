import { Todo, TodoListResponse, TodoStatusFilter, User } from "../types/todo";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const apiFetch = async <T>(
  path: string,
  init: RequestInit = {},
): Promise<T> => {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, data.message || "요청 처리에 실패했습니다.");
  }
  return data as T;
};

export const authApi = {
  checkId: (loginId: string) =>
    apiFetch<{ available: boolean; message: string }>(
      `/api/auth/check-id?loginId=${encodeURIComponent(loginId)}`,
    ),
  me: () => apiFetch<{ user: User }>("/api/auth/me"),
  login: (body: { loginId: string; password: string }) =>
    apiFetch<{ message: string; user: User }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  signup: (body: {
    loginId: string;
    password: string;
    name: string;
    phone?: string;
  }) =>
    apiFetch<{ message: string; user: User }>("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  logout: () =>
    apiFetch<{ message: string }>("/api/auth/logout", { method: "POST" }),
};

export const todoApi = {
  list: (date: string, status: TodoStatusFilter) =>
    apiFetch<TodoListResponse>(
      `/api/todos?date=${encodeURIComponent(date)}&status=${status}`,
    ),
  create: (body: {
    title: string;
    date: string;
    category?: string;
    dueTime?: string;
  }) => {
    apiFetch<{ todo: Todo }>("/api/todos", {
      method: "POST",
      body: JSON.stringify(body),
    });
  },
  update: (
    id: number,
    body: Partial<Pick<Todo, "title" | "category" | "dueTime" | "isDone">>,
  ) =>
    apiFetch<{ message: string; todo: Todo }>(`/api/todos/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  remove: (id: number) =>
    apiFetch<{ message: string }>(`/api/todos/${id}`, { method: "DELETE" }),
};
