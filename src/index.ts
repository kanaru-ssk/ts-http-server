import { Hono } from "hono";
import { newTaskFactory } from "@/domain/task/factory";
import { newTaskRepository } from "@/infrastructure/memory/task/repository";
import { handleGetHealthz } from "@/interface/http/handler/healthz";
import { newTaskHandler } from "@/interface/http/handler/task";
import { newClock } from "@/lib/clock";
import { newSecureGenerator } from "@/lib/id";
import { newTaskUseCase } from "@/usecase/task";

const clock = newClock();
const idGenerator = newSecureGenerator();
const taskFactory = newTaskFactory(clock, idGenerator);
const taskRepository = newTaskRepository();
const taskUseCase = newTaskUseCase(clock, taskFactory, taskRepository);
const taskHandler = newTaskHandler(taskUseCase);

const app = new Hono();

app.get("/", (c) => {
	return c.text("Hello Hono!");
});

app.get("/healthz", handleGetHealthz);

app.post("/core/v1/task/get", (c) => taskHandler.handleGetV1(c));
app.post("/core/v1/task/listAll", (c) => taskHandler.handleListAllV1(c));
app.post("/core/v1/task/create", (c) => taskHandler.handleCreateV1(c));
app.post("/core/v1/task/update", (c) => taskHandler.handleUpdateV1(c));
app.post("/core/v1/task/delete", (c) => taskHandler.handleDeleteV1(c));

export default app;
