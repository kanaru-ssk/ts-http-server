import { Hono } from "hono";
import {
  createTaskHandler,
  deleteTaskHandler,
  getTaskHandler,
  listTasksHandler,
  updateTaskHandler,
} from "./http/handlers/task.ts";
import { errorHandler } from "./http/handlers/error.ts";
import { HTTPException } from "hono/http-exception";
import type { AppEnv } from "./factory.ts";
import { csrf } from "hono/csrf";

const app = new Hono<AppEnv>();

app.use(csrf());

app.post("/api/v1/task/get", getTaskHandler);
app.post("/api/v1/task/list", listTasksHandler);
app.post("/api/v1/task/create", createTaskHandler);
app.post("/api/v1/task/update", updateTaskHandler);
app.post("/api/v1/task/delete", deleteTaskHandler);

app.notFound(() => {
  throw new HTTPException(404, { message: "NOT_FOUND" });
});
app.onError(errorHandler);

export default app;
