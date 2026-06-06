import type { Context } from "hono";

export function handleGetHealthz(c: Context) {
	return c.text("OK");
}
