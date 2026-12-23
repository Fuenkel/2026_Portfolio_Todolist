"use client";

import { useState } from "react";

interface Props {
  disabled?: boolean;
  onSubmit: (input: {
    title: string;
    category: string;
    dueTime?: string;
  }) => Promise<void>;
}
export const TodoComposer = ({ disabled, onSubmit }: Props) => {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("업무");
  const [dueTime, setDueTime] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    await onSubmit({
      title: trimmed,
      category: category.trim() || "업무",
      dueTime: dueTime.trim() || undefined,
    });
    setTitle("");
    setDueTime("");
  };
  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap gap-2">
      <input
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        className="w-24 rounded border px-3 py-2 text-sm"
        placeholder="카테고리"
      />
      <input
        type="time"
        value={dueTime}
        onChange={(e) => setDueTime(e.target.value)}
        className="rounded border px-2 py-2 text-sm"
      />
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="min-w-48 flex-1 rounded border px-3 py-2 text-sm"
        placeholder="할 일을 입력하세요"
      />
      <button
        type="submit"
        disabled={disabled}
        className="rounded bg-neutral-900 px-4 py-2 text-sm text-white hover:bg-neutral-800 disabled:opacity-50"
      >
        추가
      </button>
    </form>
  );
};
