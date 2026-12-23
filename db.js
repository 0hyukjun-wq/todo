//.env 파일(DB 아이디, 비밀번호, 주소가 들어 있는 파일)을 읽어서
// Node.js가 쓸 수 있게 process.env 담음
import "dotenv/config";

import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "./generated/prisma/client.ts";

const adapter = new PrismaMariaDb({
  host: "localhost",
  user: "root",
  port: 3306,
  password: "1234",
  database: "todo",
});

export const prisma = new PrismaClient({ adapter });
