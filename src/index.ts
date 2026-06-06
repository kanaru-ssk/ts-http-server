import { Hono } from "hono";
import { newTaskFactory } from "@/domain/task/factory";
import { newD1TaskRepository } from "@/infrastructure/d1/task/repository";
import { handleGetHealthz } from "@/interface/http/handler/healthz";
import { newTaskHandler } from "@/interface/http/handler/task";
import { newClock } from "@/lib/clock";
import { newSecureGenerator } from "@/lib/id";
import { newTaskUseCase } from "@/usecase/task";

const app = new Hono<{ Bindings: CloudflareBindings }>();

const clock = newClock();
const idGenerator = newSecureGenerator();
const taskFactory = newTaskFactory(clock, idGenerator);

app.get("/healthz", handleGetHealthz);

const routes = app.route(
	"/",
	new Hono<{ Bindings: CloudflareBindings }>().use("*", async (c) => {
		const taskRepository = newD1TaskRepository(c.env.DB);
		const taskUseCase = newTaskUseCase(clock, taskFactory, taskRepository);
		const taskHandler = newTaskHandler(taskUseCase);

		return taskHandler.fetch(c.req.raw, c.env, c.executionCtx);
	}),
);

export default app;
export type AppType = typeof routes;
