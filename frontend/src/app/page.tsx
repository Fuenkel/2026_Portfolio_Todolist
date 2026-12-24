"use client";

import { useTodos } from "@/hooks/useTodos";
import { TodoHeader } from "@/components/TodoHeader";
import { TodoToolbar } from "@/components/TodoToolbar";
import { TodoComposer } from "@/components/TodoComposer";
import { TodoItem } from "@/components/TodoItem";

const TodoPage = () => {
  const {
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
  } = useTodos();

  // const { user } = useUser();
  // const { date, setDate } = useDate();
  // const {error,loading,logout} = useLogin();

  if (loading) {
    return <main className="p-8 text-sm text-neutral-500">불러오는 중...</main>;
  }
  return (
    <main className="mx-auto max-w-2xl space-y-6 p-6">
      <TodoHeader user={user} onLogout={logout} />
      <TodoToolbar
        date={date}
        status={status}
        summary={summary}
        onDateChange={setDate}
        onStatusChange={setStatus}
      />
      <TodoComposer disabled={submitting} onSubmit={addTodo} />

      {error && <p className="text-sm text-red-600">{error}</p>}

      <ul className="divide-y rounded border">
        {todos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={toggleTodo}
            onEdit={editTodo}
            onDelete={removeTodo}
          />
        ))}
        {todos.length === 0 && (
          <li className="px-4 py-8 text-center text-sm text-neutral-400">
            등록된 할 일이 없습니다.
          </li>
        )}
      </ul>
    </main>
  );
};

export default TodoPage;
