import prisma from "../lib/prisma.js";
import { HttpError } from "../utils/httpError.js";
import { parseDateOnly } from "../validators/todoValidator.js";

const getOwnedTodo = async (todoId, userId) => {
  const todo = await prisma.todo.findUnique({ where: { id: todoId } });
  if (!todo) throw new HttpError(404, "할 일을 찾을 수 없습니다.");
  if (todo.userId !== userId) throw new HttpError(403, "권한이 없습니다.");
  return todo;
};

export const listTodosByDate = async ({ userId, dateStr, status }) => {
  const targetDate = parseDateOnly(dateStr);
  const calendar = await prisma.calendar.findUnique({ where: { targetDate } });

  if (!calendar) {
    return {
      date: dateStr,
      todos: [],
      summary: { total: 0, completed: 0, remaining: 0 },
    };
  }

  const todos = await prisma.todo.findMany({
    where: {
      userId,
      calendarId: calendar.id,
      ...(status === "active" ? { isDone: false } : {}),
      ...(status === "done" ? { isDone: true } : {}),
    },
    orderBy: [{ isDone: "asc" }, { id: "asc" }],
  });

  const allDayTodos = await prisma.todo.findMany({
    where: { userId, calendarId: calendar.id },
    select: { isDone: true },
  });

  const total = allDayTodos.length;
  const completed = allDayTodos.filter((item) => item.isDone).length;

  return {
    date: dateStr,
    todos,
    summary: { total, completed, remaining: total - completed },
  };
};

export const createTodo = async ({
  userId,
  title,
  dateStr,
  category,
  dueTime,
}) => {
  const targetDate = parseDateOnly(dateStr);
  await prisma.calendar.createMany({
    data: [{ targetDate }],
    skipDuplicates: true,
  });
  const calendar = await prisma.calendar.findUnique({ where: { targetDate } });

  return prisma.todo.create({
    data: {
      title: title.trim(),
      category: category?.trim() || "업무",
      dueTime: dueTime?.trim() || null,
      userId,
      calendarId: calendar.id,
    },
  });
};

export const updateTodo = async ({ userId, todoId, payload }) => {
  await getOwnedTodo(todoId, userId);
  const { title, category, dueTime, isDone } = payload;

  return prisma.todo.update({
    where: { id: todoId },
    data: {
      ...(title !== undefined ? { title: title.trim() } : {}),
      ...(category !== undefined ? { category: category.trim() } : {}),
      ...(dueTime !== undefined ? { dueTime: dueTime?.trim() || null } : {}),
      ...(typeof isDone === "boolean" ? { isDone } : {}),
    },
  });
};

export const deleteTodo = async ({ userId, todoId }) => {
  await getOwnedTodo(todoId, userId);
  await prisma.todo.delete({ where: { id: todoId } });
};
