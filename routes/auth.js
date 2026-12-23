import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../db.js";

const router = express.Router();
const JWT_SECRET = "my-secret-key";

router.post("/signup", async (req, res) => {
  const { email, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: { email: email, password: hashedPassword },
  });

  return res.json({
    data: "회원가입 완료",
    meta: { message: "회원가입이 완료되었습니다.", success: true },
  });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await prisma.user.findFirst({ where: { email: email } });
  if (!user) {
    return res.json({
      data: null,
      meta: { message: "이메일이 없습니다", success: false },
    });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.json({
      data: null,
      meta: { message: "비밀번호가 틀립니다", success: false },
    });
  }

  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "1d" });
  return res.json({
    data: { token: token, email: user.email },
    meta: { message: "로그인 성공", success: true },
  });
});

export default router;
