import { Hono } from "hono";
import {
  createTaskHandler,
  deleteTaskHandler,
  getTaskHandler,
  listTasksHandler,
  updateTaskHandler,
} from "./http/handlers/task.ts";
import { errorHandler } from "./http/handlers/error-handler.ts";
import { healthHandler } from "./http/handlers/health.ts";
import { HTTPException } from "hono/http-exception";
import type { AppEnv, AuthedEnv } from "./http/factory.ts";
import { csrf } from "hono/csrf";
import { accessMiddleware } from "./http/middleware/access.ts";

const app = new Hono<AppEnv>();

app.use(csrf());

// 認証なしで公開するルート。authed より前に登録する。
app.get("/health", healthHandler);

// ここから先は、未定義のルートも含めて認証を必要とする。
const authed = new Hono<AuthedEnv>();
authed.use(accessMiddleware);

authed.post("/api/v1/task/get", getTaskHandler);
authed.post("/api/v1/task/list", listTasksHandler);
authed.post("/api/v1/task/create", createTaskHandler);
authed.post("/api/v1/task/update", updateTaskHandler);
authed.post("/api/v1/task/delete", deleteTaskHandler);

app.route("/", authed);

app.notFound(() => {
  throw new HTTPException(404, { message: "NOT_FOUND" });
});
app.onError(errorHandler);

export default app;
