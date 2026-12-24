import { env } from "cloudflare:workers";
import { describe, expect, test } from "vite-plus/test";
import {
  insertTask,
  NEWER_TASK_ID,
  OTHER_USER,
  setupTaskTest,
  TASK,
} from "../../../testing/task.ts";
import { createAccessContext } from "../../../testing/access-context.ts";
import app from "../../app.ts";

setupTaskTest();

const getHome = async (user_uuid = TASK.userId) =>
  app.request("/", {}, env, createAccessContext({ user_uuid }));

describe("GET /", () => {
  test("[200] ok", async () => {
    const res = await getHome();

    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain("text/html");
    const html = await res.text();
    expect(html).toMatch(/^<!DOCTYPE html>/);
    expect(html).toContain(TASK.name);
  });

  test("[200] has security headers", async () => {
    const { headers } = await getHome();

    expect(headers.get("Content-Security-Policy")).toContain("script-src 'none'");
    expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
  });

  test("[200] escapes task name", async () => {
    await insertTask({ ...TASK, id: NEWER_TASK_ID, name: "<script>" });

    const html = await (await getHome()).text();

    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("<script>");
  });

  test("[200] excludes other users' tasks", async () => {
    expect(await (await getHome(OTHER_USER.id)).text()).not.toContain(TASK.name);
  });
});
