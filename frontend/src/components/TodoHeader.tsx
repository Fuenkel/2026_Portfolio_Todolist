"use client";

import { User } from "@/types/todo";

interface Props {
  user: User | null;
  onLogout: () => void;
}

export const TodoHeader = ({ user, onLogout }: Props) => {
  return (
    <header className="flex items-center justify-between border-b pb-4">
      <div>
        <h1 className="text-xl font-semibold">To-Do</h1>
        <p className="text-sm text-neutral-500">{user?.name ?? ""}님</p>
      </div>
      <button
        type="button"
        onClick={onLogout}
        className="rounded border px-3 py-1.5 text-sm hover:bg-neutral-100"
      >
        로그아웃
      </button>
    </header>
  );
};
