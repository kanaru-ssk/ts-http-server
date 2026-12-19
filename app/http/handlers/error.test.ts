import { describe, expect, test } from "vite-plus/test";
import app from "../../index.ts";

describe("エラー応答", () => {
  const post = (body: string, contentType = "application/json") =>
    app.request("/api/v1/task/get", {
      method: "POST",
      headers: { "Content-Type": contentType },
      body,
    });

  test("JSON の構文エラーなら 400 と INVALID_REQUEST を返す", async () => {
    const res = await post("{");

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "INVALID_REQUEST" });
  });

  test("本文がオブジェクトでなければ 400 と INVALID_REQUEST を返す", async () => {
    const res = await post("null");

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "INVALID_REQUEST" });
  });

  test("CSRF と判定されれば 403 と FORBIDDEN を返す", async () => {
    const res = await post("id=1", "application/x-www-form-urlencoded");

    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: "FORBIDDEN" });
  });

  test("未定義のルートなら 404 と NOT_FOUND を返す", async () => {
    const res = await app.request("/unknown");

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "NOT_FOUND" });
  });
});
