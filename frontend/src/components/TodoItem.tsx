"use client";

import { Todo } from "@/types/todo";
import { useState } from "react";

interface Props {
  todo: Todo;
  onToggle: (todo: Todo) => void;
  onEdit: (
    id: number,
    patch: Partial<Pick<Todo, "title" | "category" | "dueTime">>,
  ) => Promise<void>;
  onDelete: (id: number) => void;
}
export const TodoItem = ({ todo, onToggle, onEdit, onDelete }: Props) => {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(todo.title);

  const handleSave = async () => {
    const trimmed = title.trim();
    if (!trimmed || trimmed === todo.title) {
      setTitle(todo.title);
      setEditing(false);
      return;
    }
    await onEdit(todo.id, { title: trimmed });
    setEditing(false);
  };
  return (
    <li className="flex items-center justify-between gap-3 px-4 py-3">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <input
          type="checkbox"
          checked={todo.isDone}
          onChange={() => onToggle(todo)}
        />
        <span className="shrink-0 rounded bg-neutral-100 px-2 py-0.5 text-xs">
          {todo.category}
        </span>
        {todo.dueTime && (
          <span className="shrink-0 text-xs text-neutral-500">
            {todo.dueTime}
          </span>
        )}
        {editing ? (
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSave();
              if (e.key === "Escape") {
                setTitle(todo.title);
                setEditing(false);
              }
            }}
            className="flex-1 rounded border px-2 py-0.5 text-sm"
            autoFocus
          />
        ) : (
          <span
            className={`truncate ${todo.isDone ? "text-neutral-400 line-through" : ""}`}
          >
            {todo.title}
          </span>
        )}
      </div>

      <div className="flex shrink-0 gap-2 text-xs">
        {editing ? (
          <button
            type="button"
            onClick={handleSave}
            className="text-blue-600 hover:underline"
          >
            저장
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="text-neutral-600 hover:underline"
          >
            수정
          </button>
        )}
        <button
          type="button"
          onClick={() => onDelete(todo.id)}
          className="text-red-600 hover:underline"
        >
          삭제
        </button>
      </div>
    </li>
  );
};
