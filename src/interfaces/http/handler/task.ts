import { zValidator } from "@hono/zod-validator";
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
	.get(
		"/v1/task/get",
		zValidator("query", z.object({ id: taskIdSchema }), (result, c) => {
			if (!result.success) {
				return c.json({ error: HANDLER_ERROR.BAD_REQUEST }, 400);
			}
		}),
		async (c: Context) => {
			const { id } = c.req.valid("query");
			const result = await getTaskUseCase(c.env.DB, id);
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
		},
	)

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

	.post(
		"/v1/task/create",
		zValidator("json", z.object({ title: taskTitleSchema }), (result, c) => {
			if (!result.success) {
				return c.json({ error: HANDLER_ERROR.BAD_REQUEST }, 400);
			}
		}),
		async (c: Context) => {
			const { title } = c.req.valid("json");
			const result = await createTaskUseCase(
				clock,
				idGenerator,
				c.env.DB,
				title,
			);
			if (result.ok) {
				return c.json(result.value);
			}

			return c.json(
				{ error: result.error ?? HANDLER_ERROR.INTERNAL_SERVER_ERROR },
				500,
			);
		},
	)

	.post(
		"/v1/task/update",
		zValidator(
			"json",
			z.object({
				id: taskIdSchema,
				title: taskTitleSchema,
				status: taskStatusSchema,
			}),
			(result, c) => {
				if (!result.success) {
					return c.json({ error: HANDLER_ERROR.BAD_REQUEST }, 400);
				}
			},
		),
		async (c: Context) => {
			const { id, title, status } = c.req.valid("json");
			const result = await updateTaskUseCase(
				clock,
				c.env.DB,
				id,
				title,
				status,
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
		},
	)

	.post(
		"/v1/task/delete",
		zValidator("json", z.object({ id: taskIdSchema }), (result, c) => {
			if (!result.success) {
				return c.json({ error: TASK_ERROR.INVALID_ID }, 400);
			}
		}),
		async (c: Context) => {
			const { id } = c.req.valid("json");
			const result = await deleteTaskUseCase(c.env.DB, id);
			if (result.ok) {
				return c.json(result.value);
			}

			if (result.error === TASK_ERROR.NOT_FOUND) {
				return c.json({ error: result.error }, 404);
			}

			return c.json({ error: HANDLER_ERROR.INTERNAL_SERVER_ERROR }, 500);
		},
	);

export default app;
