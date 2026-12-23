"use client";

import type { TodoStatusFilter, TodoSummary } from "@/types/todo";

const FILTERS: { value: TodoStatusFilter; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "active", label: "진행중" },
  { value: "done", label: "완료" },
];

interface Props {
  date: string;
  status: TodoStatusFilter;
  summary: TodoSummary;
  onDateChange: (date: string) => void;
  onStatusChange: (status: TodoStatusFilter) => void;
}

export const TodoToolbar = ({
  date,
  status,
  summary,
  onDateChange,
  onStatusChange,
}: Props) => {
  return (
    <section className="flex flex-wrap items-center justify-between gap-3">
      <input
        type="date"
        value={date}
        onChange={(e) => onDateChange(e.target.value)}
        className="rounded border px-3 py-1.5 text-sm"
      />
      <div className="flex gap-1">
        {FILTERS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => onStatusChange(tab.value)}
            className={`rounded px-3 py-1.5 text-sm ${
              status === tab.value
                ? "bg-neutral-900 text-white"
                : "bg-neutral-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="text-sm text-neutral-600">
        완료 {summary.completed}/{summary.total} (남음 {summary.remaining})
      </div>
    </section>
  );
};
