import { type Context, Hono } from "hono";
import taskHandler from "@/interfaces/http/handler/task";

const app = new Hono<{ Bindings: CloudflareBindings }>();

app.get("/healthz", (c: Context) => c.text("OK"));
app.route("/core", taskHandler);

export default app;
