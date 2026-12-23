import express from "express";
import authRouter from "./routes/auth.js";
import { prisma } from "./db.js";
import {
  dateQuerySchema,
  monthQuerySchema,
  createTodoSchema,
  updateTodoSchema,
} from "./schemas.js";

const app = express();
app.use(express.json());

const send = (res, data, status = 200) => res.status(status).json({ data });
const fail = (res, status, code, message, fields) =>
  res.status(status).json({
    error: fields ? { code, message, fields } : { code, message },
  });

const validate =
  (schema, source = "body") =>
  (req, res, next) => {
    const { error, value } = schema.validate(req[source], {
      abortEarly: false,
    });
    if (error) {
      const fields = {};
      for (const d of error.details) {
        const key = d.path[0] || "_";
        if (!fields[key]) fields[key] = d.message;
      }
      return fail(
        res,
        400,
        "VALIDATION_FAILED",
        "입력값을 확인하세요.",
        fields,
      );
    }
    if (source !== "query") {
      req[source] = value;
    }
    next();
  };

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PATCH, DELETE, OPTIONS",
  );
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.get("/", (req, res) => {
  res.send("서버 온");
});

app.get(
  "/api/todos",
  validate(dateQuerySchema, "query"),
  async (req, res, next) => {
    try {
      const date = String(req.query.date);
      const todos = await prisma.todo.findMany({
        where: { date },
        orderBy: { id: "asc" },
      });
      return send(res, todos);
    } catch (err) {
      next(err);
    }
  },
);

app.get(
  "/api/todos/summary",
  validate(monthQuerySchema, "query"),
  async (req, res, next) => {
    try {
      const month = String(req.query.month);
      const todos = await prisma.todo.findMany({
        where: {
          date: {
            startsWith: `${month}-`,
          },
        },
        select: {
          date: true,
          done: true,
        },
        orderBy: { date: "asc" },
      });

      const map = {};
      for (const t of todos) {
        if (!map[t.date]) {
          map[t.date] = { date: t.date, total: 0, done: 0 };
        }
        map[t.date].total += 1;
        if (t.done) map[t.date].done += 1;
      }

      return send(res, Object.values(map));
    } catch (err) {
      next(err);
    }
  },
);

app.get("/api/todos/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return fail(res, 400, "INVALID_ID", "잘못된 ID입니다.");
    }
    const todo = await prisma.todo.findUnique({ where: { id } });
    if (!todo) {
      return fail(res, 404, "TODO_NOT_FOUND", "할 일을 찾을 수 없습니다.");
    }
    return send(res, todo);
  } catch (err) {
    next(err);
  }
});

app.post("/api/todos", validate(createTodoSchema), async (req, res, next) => {
  try {
    const { date, title, user_id = 1 } = req.body;
    const todo = await prisma.todo.create({
      data: { date, title, user_id: Number(user_id) },
    });
    return res
      .status(201)
      .location(`/api/todos/${todo.id}`)
      .json({ data: todo });
  } catch (err) {
    next(err);
  }
});

app.patch(
  "/api/todos/:id",
  validate(updateTodoSchema),
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return fail(res, 400, "INVALID_ID", "잘못된 ID입니다.");
      }
      const { title, done } = req.body;
      const todo = await prisma.todo.update({
        where: { id },
        data: {
          ...(title !== undefined && { title }),
          ...(done !== undefined && { done }),
        },
      });
      return send(res, todo);
    } catch (err) {
      if (err.code === "P2025") {
        return fail(res, 404, "TODO_NOT_FOUND", "할 일을 찾을 수 없습니다.");
      }
      next(err);
    }
  },
);

app.delete("/api/todos/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return fail(res, 400, "INVALID_ID", "잘못된 ID입니다.");
    }
    await prisma.todo.delete({ where: { id } });
    return res.status(204).end();
  } catch (err) {
    if (err.code === "P2025") {
      return fail(res, 404, "TODO_NOT_FOUND", "할 일을 찾을 수 없습니다.");
    }
    next(err);
  }
});

app.use(authRouter);

app.use((req, res) => {
  return fail(res, 404, "ROUTE_NOT_FOUND", "존재하지 않는 경로입니다.");
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return fail(res, 400, "INVALID_JSON", "올바른 JSON 형식이 아닙니다.");
  }
  console.error(err);
  return fail(res, 500, "INTERNAL_ERROR", "서버 오류가 발생했습니다.");
});

app.listen(4000, () => {
  console.log("Express server running on http://localhost:4000");
});
