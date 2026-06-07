import type { Clock } from "@/lib/clock";
import type { IDGenerator } from "@/lib/id";
import type { Result } from "@/lib/result";
import type { TaskError } from "@/models/task/error";
import { newTask, updateTitleAndStatus } from "@/models/task/factory";
import type { Task, TaskId, TaskStatus, TaskTitle } from "@/models/task/model";
import {
	createTaskRepository,
	deleteTaskRepository,
	getTaskRepository,
	listAllTaskRepository,
	updateTaskRepository,
} from "@/models/task/repository";

export interface TaskUseCase {
	get: (id: string) => Promise<Result<Task, TaskError>>;
	listAll: () => Promise<Result<Task[], TaskError>>;
	create: (title: string) => Promise<Result<Task, TaskError>>;
	update: (
		id: string,
		title: string,
		status: string,
	) => Promise<Result<Task, TaskError>>;
	delete: (id: string) => Promise<Result<null, TaskError>>;
}

export async function getTaskUseCase(db: D1Database, id: TaskId) {
	return getTaskRepository(db, id);
}

export async function listAllTaskUseCase(db: D1Database) {
	return listAllTaskRepository(db);
}

export async function createTaskUseCase(
	clock: Clock,
	idGenerator: IDGenerator,
	db: D1Database,
	title: TaskTitle,
) {
	const newTaskResult = newTask(clock, idGenerator, title);
	if (!newTaskResult.ok) {
		return newTaskResult;
	}

	return createTaskRepository(db, newTaskResult.value);
}

export async function updateTaskUseCase(
	clock: Clock,
	db: D1Database,
	id: TaskId,
	title: TaskTitle,
	status: TaskStatus,
) {
	const existTaskResult = await getTaskRepository(db, id);
	if (!existTaskResult.ok) {
		return existTaskResult;
	}

	const updatedTaskResult = updateTitleAndStatus(
		clock,
		existTaskResult.value,
		title,
		status,
	);
	if (!updatedTaskResult.ok) {
		return updatedTaskResult;
	}

	return updateTaskRepository(db, updatedTaskResult.value);
}

export async function deleteTaskUseCase(db: D1Database, id: TaskId) {
	return deleteTaskRepository(db, id);
}
