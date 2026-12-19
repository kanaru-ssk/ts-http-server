import { Hono } from "hono";
import { getTaskHandler } from "./http/handlers/task.ts";
import { errorHandler } from "./http/handlers/error.ts";
import { HTTPException } from "hono/http-exception";

const app = new Hono();

app.post("/api/v1/task/get", getTaskHandler);

app.notFound(() => {
  throw new HTTPException(404);
});
app.onError(errorHandler);

export default app;
