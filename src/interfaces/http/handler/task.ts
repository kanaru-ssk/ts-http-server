import type { Context } from "hono";
import { Hono } from "hono";
import z from "zod";
import { newClock } from "@/lib/clock";
import { newIdGenerator } from "@/lib/id";
import { TASK_ERROR } from "@/models/task/error";
import {
	taskIdSchema,
	taskStatusSchema,
	taskTitleSchema,
} from "@/models/task/model";
import {
	createTaskUseCase,
	deleteTaskUseCase,
	getTaskUseCase,
	listAllTaskUseCase,
	updateTaskUseCase,
} from "@/usecase/task";

const HANDLER_ERROR = {
	BAD_REQUEST: "BAD_REQUEST",
	INTERNAL_SERVER_ERROR: "INTERNAL_SERVER_ERROR",
};

const clock = newClock();
const idGenerator = newIdGenerator();

const app = new Hono<{ Bindings: CloudflareBindings }>()
	.get("/v1/task/get", async (c: Context) => {
		const parsedId = taskIdSchema.safeParse(c.req.query("id"));
		if (!parsedId.success) {
			return c.json({ error: HANDLER_ERROR.BAD_REQUEST }, 400);
		}

		const result = await getTaskUseCase(c.env.DB, parsedId.data);
		if (result.ok) {
			return c.json(result.value);
		}

		if (result.error === TASK_ERROR.NOT_FOUND) {
			return c.json({ error: result.error }, 404);
		}

		return c.json(
			{ error: result.error ?? HANDLER_ERROR.INTERNAL_SERVER_ERROR },
			500,
		);
	})

	.get("/v1/task/listAll", async (c: Context) => {
		const result = await listAllTaskUseCase(c.env.DB);
		if (result.ok) {
			return c.json(result.value);
		}

		return c.json(
			{ error: result.error ?? HANDLER_ERROR.INTERNAL_SERVER_ERROR },
			500,
		);
	})

	.post("/v1/task/create", async (c: Context) => {
		const bodySchema = z.object({ title: taskTitleSchema });
		const body = bodySchema.safeParse(await c.req.json());
		if (!body.success) {
			return c.json({ error: HANDLER_ERROR.BAD_REQUEST }, 400);
		}

		const result = await createTaskUseCase(
			clock,
			idGenerator,
			c.env.DB,
			body.data.title,
		);
		if (result.ok) {
			return c.json(result.value);
		}

		return c.json(
			{ error: result.error ?? HANDLER_ERROR.INTERNAL_SERVER_ERROR },
			500,
		);
	})

	.post("/v1/task/update", async (c: Context) => {
		const bodySchema = z.object({
			id: taskIdSchema,
			title: taskTitleSchema,
			status: taskStatusSchema,
		});
		const body = bodySchema.safeParse(await c.req.json());
		if (!body.success) {
			return c.json({ error: HANDLER_ERROR.BAD_REQUEST }, 400);
		}

		const result = await updateTaskUseCase(
			clock,
			c.env.DB,
			body.data.id,
			body.data.title,
			body.data.status,
		);
		if (result.ok) {
			return c.json(result.value);
		}

		if (result.error === TASK_ERROR.NOT_FOUND) {
			return c.json({ error: result.error }, 404);
		}

		return c.json(
			{ error: result.error ?? HANDLER_ERROR.INTERNAL_SERVER_ERROR },
			500,
		);
	})

	.post("/v1/task/delete", async (c: Context) => {
		const bodySchema = z.object({ id: taskIdSchema });
		const body = bodySchema.safeParse(await c.req.json());
		if (!body.success) {
			return c.json({ error: TASK_ERROR.INVALID_ID }, 400);
		}

		const result = await deleteTaskUseCase(c.env.DB, body.data.id);
		if (result.ok) {
			return c.json(result.value);
		}

		if (result.error === TASK_ERROR.NOT_FOUND) {
			return c.json({ error: result.error }, 404);
		}

		return c.json({ error: HANDLER_ERROR.INTERNAL_SERVER_ERROR }, 500);
	});

export default app;
