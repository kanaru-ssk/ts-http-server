import { Hono } from "hono";
import { createTaskHandler } from "./handlers/task/create.ts";
import { deleteTaskHandler } from "./handlers/task/delete.ts";
import { getTaskHandler } from "./handlers/task/get.ts";
import { listTasksHandler } from "./handlers/task/list.ts";
import { updateTaskHandler } from "./handlers/task/update.ts";
import { errorHandler } from "./handlers/error-handler.tsx";
import { healthHandler } from "./handlers/health.ts";
import { createTaskFormHandler } from "./handlers/page/create-task.ts";
import { homePageHandler } from "./handlers/page/home.tsx";
import { HTTPException } from "hono/http-exception";
import type { AppEnv, AuthedEnv } from "./factory.ts";
import { csrf } from "hono/csrf";
import { secureHeaders } from "hono/secure-headers";
import { accessMiddleware } from "./middleware/access.ts";
import { rateLimitMiddleware } from "./middleware/rate-limit.ts";

/** HTTP リクエストを処理する Hono のアプリ。middleware とルートを組み立てる。 */
const app = new Hono<AppEnv>();

app.use(
  secureHeaders({
    contentSecurityPolicy: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'none'"],
      styleSrc: ["'self'"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
    },
  }),
);
app.use(csrf());
app.use(rateLimitMiddleware);

// 認証なしで公開するルート。authed より前に登録する。
app.get("/api/health", healthHandler);

// ここから先は、未定義のルートも含めて認証を必要とする。
const authed = new Hono<AuthedEnv>();
authed.use(accessMiddleware);

// 画面
authed.get("/", homePageHandler);
authed.post("/tasks", createTaskFormHandler);

// API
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
