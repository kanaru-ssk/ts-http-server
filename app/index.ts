import { Hono } from "hono";
import { getTaskHandler } from "./http/handlers/task.ts";
import { errorHandler } from "./http/handlers/error.ts";
import { HTTPException } from "hono/http-exception";
import type { AppEnv } from "./factory.ts";

const app = new Hono<AppEnv>();

app.post("/api/v1/task/get", getTaskHandler);

app.notFound(() => {
  throw new HTTPException(404);
});
app.onError(errorHandler);

export default app;
