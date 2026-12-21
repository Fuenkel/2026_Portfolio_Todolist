import * as todoService from "../services/todoService.js";
import { parseTodoId } from "../validators/todoValidator.js";

export const getTodos = async (req, res, next) => {
  try {
    const dateStr = req.query.date || new Date().toISOString().slice(0, 10);
    const status = req.query.status || "all";
    const result = await todoService.listTodosByDate({
      userId: req.user.id,
      dateStr,
      status,
    });
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

export const postTodo = async (req, res, next) => {
  try {
    const { title, date, category, dueTime } = req.body;
    if (!title?.trim())
      return res.status(400).json({ message: "할 일 내용을 입력해 주세요." });
    const todo = await todoService.createTodo({
      userId: req.user.id,
      title,
      dateStr: date || new Date().toISOString().slice(0, 10),
      category,
      dueTime,
    });
    res.status(201).json({ message: "할 일이 추가되었습니다.", todo });
  } catch (err) {
    next(err);
  }
};

export const patchTodo = async (req, res, next) => {
  try {
    const todoId = parseTodoId(req.params.id);
    const todo = await todoService.updateTodo({
      userId: req.user.id,
      todoId,
      payload: req.body,
    });
    res.status(200).json({ message: "할 일이 수정되었습니다.", todo });
  } catch (err) {
    next(err);
  }
};

export const removeTodo = async (req, res, next) => {
  try {
    const todoId = parseTodoId(req.params.id);
    await todoService.deleteTodo({ userId: req.user.id, todoId });
    res.status(200).json({ message: "할 일이 삭제되었습니다." });
  } catch (err) {
    next(err);
  }
};
