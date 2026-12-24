import { HttpError } from "../utils/httpError.js";

export const parseTodoId = (rawId) => {
  const todoId = Number(rawId);
  if (!Number.isInteger(todoId) || todoId <= 0) {
    throw new HttpError(400, "올바르지 않은 할 일 ID입니다.");
  }
  return todoId;
};

export const parseDateOnly = (dateStr) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    throw new HttpError(400, "날짜 형식이 올바르지 않습니다. (YYYY-MM-DD)");
  }
  const parsed = new Date(`${dateStr}T00:00:00.000Z`);
  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== dateStr
  ) {
    throw new HttpError(400, "날짜 형식이 올바르지 않습니다. (YYYY-MM-DD)");
  }
  return parsed;
};

export const assertValidTitle = (title) => {
  if (typeof title !== "string" || !title.trim() || title.trim().length > 191) {
    throw new HttpError(400, "할 일은 1~191자로 입력해 주세요.");
  }
};
