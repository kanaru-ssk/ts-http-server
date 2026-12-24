import { env } from "cloudflare:workers";
import { describe, expect, test } from "vite-plus/test";
import { post, setupTaskTest, TASK, USER } from "../../../testing/task.ts";
import { createAccessContext } from "../../../testing/access-context.ts";
import app from "../../app.ts";

setupTaskTest();

const submit = async (name: string, secFetchSite = "same-origin") =>
  app.request(
    "/tasks",
    {
      method: "POST",
      headers: { "Sec-Fetch-Site": secFetchSite },
      body: new URLSearchParams({ name }),
    },
    env,
    createAccessContext({ user_uuid: USER.id }),
  );

const listTaskNames = async () => {
  const res = await post("/api/v1/task/list");
  const { tasks } = await res.json<{ tasks: (typeof TASK)[] }>();
  return tasks.map((task) => task.name);
};

describe("POST /tasks", () => {
  test("[303] ok", async () => {
    const res = await submit("卵を買う");

    expect(res.status).toBe(303);
    expect(res.headers.get("Location")).toBe("/");
    expect(await listTaskNames()).toEqual(["卵を買う", TASK.name]);
  });

  test("[400] name is empty", async () => {
    const res = await submit("");

    expect(res.status).toBe(400);
    expect(await res.text()).toContain("INVALID_TASK_NAME");
    expect(await listTaskNames()).toEqual([TASK.name]);
  });

  test("[403] cross-site request", async () => {
    expect((await submit("卵を買う", "cross-site")).status).toBe(403);
    expect(await listTaskNames()).toEqual([TASK.name]);
  });
});
