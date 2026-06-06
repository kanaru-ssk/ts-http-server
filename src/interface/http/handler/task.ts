import type { Context } from "hono";
import { Hono } from "hono";
import z from "zod";
import { TASK_ERROR } from "@/domain/task/error";
import type { TaskUseCase } from "@/usecase/task";

const HANDLER_ERROR = {
	BAD_REQUEST: "BAD_REQUEST",
};

export function newTaskHandler(taskUseCase: TaskUseCase) {
	return new Hono<{ Bindings: CloudflareBindings }>()

		.post("/core/v1/task/get", async (c: Context) => {
			const bodySchema = z.object({ id: z.string() });
			const body = bodySchema.safeParse(await c.req.json());
			if (!body.success) {
				return c.json({ error: HANDLER_ERROR.BAD_REQUEST }, 400);
			}

			const result = await taskUseCase.get(body.data.id);
			if (result.ok) {
				return c.json(result.value);
			}

			if (
				result.error === TASK_ERROR.INVALID_ID ||
				result.error === TASK_ERROR.INVALID_TITLE ||
				result.error === TASK_ERROR.INVALID_STATUS
			) {
				return c.json({ error: result.error }, 400);
			}

			if (result.error === TASK_ERROR.NOT_FOUND) {
				return c.json({ error: result.error }, 404);
			}

			return c.json({ error: result.error }, 500);
		})

		.post("/core/v1/task/listAll", async (c: Context) => {
			const result = await taskUseCase.listAll();
			if (result.ok) {
				return c.json(result.value);
			}

			return c.json({ error: result.error }, 500);
		})

		.post("/core/v1/task/create", async (c: Context) => {
			const bodySchema = z.object({ title: z.string() });
			const body = bodySchema.safeParse(await c.req.json());
			if (!body.success) {
				return c.json({ error: HANDLER_ERROR.BAD_REQUEST }, 400);
			}

			const result = await taskUseCase.create(body.data.title);
			if (result.ok) {
				return c.json(result.value);
			}

			if (result.error === TASK_ERROR.INVALID_TITLE) {
				return c.json({ error: result.error }, 400);
			}

			return c.json({ error: result.error }, 500);
		})

		.post("/core/v1/task/update", async (c: Context) => {
			const bodySchema = z.object({
				id: z.string(),
				title: z.string(),
				status: z.string(),
			});
			const body = bodySchema.safeParse(await c.req.json());
			if (!body.success) {
				return c.json({ error: HANDLER_ERROR.BAD_REQUEST }, 400);
			}

			const result = await taskUseCase.update(
				body.data.id,
				body.data.title,
				body.data.status,
			);
			if (result.ok) {
				return c.json(result.value);
			}

			if (
				result.error === TASK_ERROR.INVALID_ID ||
				result.error === TASK_ERROR.INVALID_TITLE ||
				result.error === TASK_ERROR.INVALID_STATUS
			) {
				return c.json({ error: result.error }, 400);
			}

			if (result.error === TASK_ERROR.NOT_FOUND) {
				return c.json({ error: result.error }, 404);
			}

			return c.json({ error: result.error }, 500);
		})

		.post("/core/v1/task/delete", async (c: Context) => {
			const bodySchema = z.object({ id: z.string() });
			const body = bodySchema.safeParse(await c.req.json());
			if (!body.success) {
				return c.json({ error: HANDLER_ERROR.BAD_REQUEST }, 400);
			}

			const result = await taskUseCase.delete(body.data.id);
			if (result.ok) {
				return c.json(result.value);
			}

			if (result.error === TASK_ERROR.INVALID_ID) {
				return c.json({ error: result.error }, 400);
			}

			if (result.error === TASK_ERROR.NOT_FOUND) {
				return c.json({ error: result.error }, 404);
			}

			return c.json({ error: result.error }, 500);
		});
}
