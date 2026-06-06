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

function getTaskHandler(db: D1Database) {
	const taskRepository = newD1TaskRepository(db);
	const taskUseCase = newTaskUseCase(clock, taskFactory, taskRepository);
	return newTaskHandler(taskUseCase);
}

app.get("/", (c) => {
	return c.text("Hello Hono!");
});

app.get("/healthz", handleGetHealthz);

app.post("/core/v1/task/get", (c) => getTaskHandler(c.env.DB).handleGetV1(c));
app.post("/core/v1/task/listAll", (c) =>
	getTaskHandler(c.env.DB).handleListAllV1(c),
);
app.post("/core/v1/task/create", (c) =>
	getTaskHandler(c.env.DB).handleCreateV1(c),
);
app.post("/core/v1/task/update", (c) =>
	getTaskHandler(c.env.DB).handleUpdateV1(c),
);
app.post("/core/v1/task/delete", (c) =>
	getTaskHandler(c.env.DB).handleDeleteV1(c),
);

export default app;
