import { parseID, type Task, updateTitleAndStatus } from "@/domain/task/entity";
import type { TaskError } from "@/domain/task/error";
import type { TaskFactory } from "@/domain/task/factory";
import type { TaskRepository } from "@/domain/task/repository";
import type { Clock } from "@/lib/clock";
import type { Result } from "@/lib/result";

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

export function newTaskUseCase(
	clock: Clock,
	taskFactory: TaskFactory,
	taskRepository: TaskRepository,
): TaskUseCase {
	async function get(id: string) {
		const parsedId = parseID(id);
		if (!parsedId.ok) {
			return parsedId;
		}

		return taskRepository.get(parsedId.value);
	}

	async function listAll() {
		return taskRepository.listAll();
	}

	async function create(title: string) {
		const newTaskResult = taskFactory.newTask(title);
		if (!newTaskResult.ok) {
			return newTaskResult;
		}

		return taskRepository.create(newTaskResult.value);
	}

	async function update(id: string, title: string, status: string) {
		const parsedId = parseID(id);
		if (!parsedId.ok) {
			return parsedId;
		}

		const existTaskResult = await taskRepository.get(parsedId.value);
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

		return taskRepository.update(updatedTaskResult.value);
	}

	async function _delete(id: string) {
		const parsedId = parseID(id);
		if (!parsedId.ok) {
			return parsedId;
		}

		return taskRepository.delete(parsedId.value);
	}

	return { get, listAll, create, update, delete: _delete };
}
