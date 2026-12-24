"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, authApi, todoApi } from "../lib/api";
import type { Todo, TodoStatusFilter, TodoSummary, User } from "../types/todo";

const EMPTY_SUMMARY: TodoSummary = { total: 0, completed: 0, remaining: 0 };

const getLocalDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const useTodos = () => {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [date, setDate] = useState<string>("");
  const [status, setStatus] = useState<TodoStatusFilter>("all");
  const [todos, setTodos] = useState<Todo[]>([]);
  const [summary, setSummary] = useState<TodoSummary>(EMPTY_SUMMARY);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchTodos = useCallback(
    async (targetDate: string, targetStatus: TodoStatusFilter) => {
      setError(null);
      try {
        const data = await todoApi.list(targetDate, targetStatus);
        // if (signal?.aborted) return;
        setTodos(data.todos);
        setSummary(data.summary);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          router.replace("/login");
          return;
        }
        setError(
          err instanceof Error ? err.message : "할 일을 불러오지 못했습니다.",
        );
      }
    },
    [router],
  );
  useEffect(() => {
    const controller = new AbortController();
    const bootstrap = async () => {
      try {
        const { user: me } = await authApi.me();
        if (controller.signal.aborted) return;
        setUser(me);
        if (!date) {
          setDate(getLocalDateString());
          return;
        }
        await fetchTodos(date, status);
      } catch {
        if (!controller.signal.aborted) router.replace("/login");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    void bootstrap();
    return () => {
      controller.abort();
    };
  }, [date, status, fetchTodos, router]);

  const addTodo = useCallback(
    async (input: { title: string; category: string; dueTime?: string }) => {
      setSubmitting(true);
      setError(null);
      try {
        const created = await todoApi.create({ ...input, date });
        const payload = created as unknown as Todo | { todo?: Todo };
        const newTodo =
          payload && "todo" in payload && payload.todo
            ? payload.todo
            : (payload as Todo | undefined);

        if (newTodo && status !== "done") {
          setTodos((cur) =>
            cur.some((t) => t.id === newTodo.id) ? cur : [newTodo, ...cur],
          );
        }
        await fetchTodos(date, status);
      } catch (err) {
        setError(err instanceof Error ? err.message : "추가에 실패했습니다.");
      } finally {
        setSubmitting(false);
      }
    },
    [date, status, fetchTodos],
  );

  const toggleTodo = useCallback(
    async (todo: Todo) => {
      const prevTodos = todos;
      const nextDone = !todo.isDone;
      setTodos((cur) =>
        cur.map((t) => (t.id === todo.id ? { ...t, isDone: nextDone } : t)),
      );
      try {
        await todoApi.update(todo.id, { isDone: nextDone });
        await fetchTodos(date, status);
      } catch (err) {
        setTodos(prevTodos);
        setError(
          err instanceof Error ? err.message : "상태 변경에 실패했습니다.",
        );
      }
    },
    [todos, date, status, fetchTodos],
  );

  const editTodo = useCallback(
    async (
      id: number,
      patch: Partial<Pick<Todo, "title" | "category" | "dueTime">>,
    ) => {
      setError(null);
      try {
        await todoApi.update(id, patch);
        await fetchTodos(date, status);
      } catch (err) {
        setError(err instanceof Error ? err.message : "수정에 실패했습니다.");
      }
    },
    [date, status, fetchTodos],
  );

  const removeTodo = useCallback(
    async (id: number) => {
      setError(null);
      try {
        await todoApi.remove(id);
        await fetchTodos(date, status);
      } catch (err) {
        setError(err instanceof Error ? err.message : "삭제에 실패했습니다.");
      }
    },
    [date, status, fetchTodos],
  );

  const logout = useCallback(async () => {
    await authApi.logout();
    router.replace("/login");
  }, [router]);
  return {
    user,
    date,
    setDate,
    status,
    setStatus,
    todos,
    summary,
    error,
    loading,
    submitting,
    addTodo,
    toggleTodo,
    editTodo,
    removeTodo,
    logout,
  };
};
