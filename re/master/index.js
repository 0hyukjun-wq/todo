import express from "express";
import { prisma } from "./db.js";

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.send("서버 온");
});

// 팀
app.get("/teams", async (req, res) => {
  const teams = await prisma.teams.findMany();
  return res.json({ data: teams, meta: { message: "팀이 조회 완성.", success: true } });
});
app.post("/team", async (req, res) => {
  const { name } = req.body;
  await prisma.teams.create({ data: { name: name } });
  return res.json({ data: "팀이 생성되었습니다.", meta: { message: "팀이 생성되었습니다.", success: true } });
});
app.get("/attendacnes", async (req, res) => {
  const attendacnes = await prisma.attendances.findMany();
  return res.json({ data: attendacnes, meta: { message: "참석자 조회 완성.", success: true } });
});
app.get("/attendacnes/:id", async (req, res) => {
  const id = +req.params.id;
  const attendacne = await prisma.attendances.findFirst({ where: { id: id } });
  return res.json({ data: attendacne, meta: { message: "참석자 조회 완성.", success: true } });
});

app.post("/attendance", async (req, res) => {
  const { name, phone, teamId } = req.body;
  await prisma.attendances.create({ data: { name: name, phone: phone, teamId: teamId } });
  return res.json({ data: "참석자가 생성되었습니다.", meta: { message: "참석자가 생성되었습니다.", success: true } });
});

app.listen(3000, () => {
  console.log("헬로우");
});
