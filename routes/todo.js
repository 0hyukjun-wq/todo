import express from "express";
import { prisma } from "../db.js";
import { checkLogin } from "../middlewares/checkLogin.js";

const router = express.Router();

router.get("/todos", checkLogin, async (req, res) => {
  const todos = await prisma.todo.findMany({
    where: { user_id: req.userId },
  });
  return res.json({
    data: todos,
    meta: { message: "할 일 조회 완성", success: true },
  });
});

router.post("/todo", checkLogin, async (req, res) => {
  const { date, title } = req.body;
  await prisma.todo.create({
    data: { date: date, title: title, user_id: req.userId },
  });
  return res.json({
    data: "할 일이 생성되었습니다",
    meta: { message: "할 일이 생성되었습니다.", success: true },
  });
});

router.patch("/todo/:id", checkLogin, async (req, res) => {
  const id = +req.params.id;
  const { title, done } = req.body;
  await prisma.todo.update({
    where: { id: id, user_id: req.userId },
    data: { title: title, done: done },
  });
  return res.json({
    data: "할 일이 수정되었습니다.",
    meta: { message: "할 일이 수정되었습니다", success: true },
  });
});

router.delete("/todo/:id", checkLogin, async (req, res) => {
  const id = +req.params.id;
  await prisma.todo.delete({
    where: { id: id, user_id: req.userId },
  });
  return res.json({
    data: "할 일이 삭제되었습니다",
    meta: { message: "할 일이 삭제되었습니다.", success: true },
  });
});

export default router;
