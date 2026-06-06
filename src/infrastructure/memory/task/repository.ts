import { STATUS, type Status, type Task } from "@/domain/task/entity";
import { TASK_ERROR } from "@/domain/task/error";
import type { TaskRepository } from "@/domain/task/repository";
import { err, ok } from "@/lib/result";

type TaskMemory = {
	id: string;
	title: string;
	status: Status;
	created_at: string;
	updated_at: string;
};

function mapDaoToDomain(task: TaskMemory): Task {
	return {
		id: task.id,
		title: task.title,
		status: task.status,
		createdAt: new Date(task.created_at),
		updatedAt: new Date(task.updated_at),
	};
}

function mapDomainToDao(task: Task): TaskMemory {
	return {
		id: task.id,
		title: task.title,
		status: task.status,
		created_at: task.createdAt.toISOString(),
		updated_at: task.updatedAt.toISOString(),
	};
}

export function newTaskRepository(): TaskRepository {
	const tasks: TaskMemory[] = [
		{
			id: "id_01",
			title: "title_01",
			status: STATUS.TODO,
			created_at: "2026-06-06T08:21:27.000000+09:00",
			updated_at: "2026-06-06T08:21:27.000000+09:00",
		},
	];

	async function get(id: string) {
		const task = tasks.find((task) => task.id === id);
		if (!task) {
			return err(TASK_ERROR.NOT_FOUND);
		}

		return ok(mapDaoToDomain(task));
	}

	async function listAll() {
		return ok(tasks.map(mapDaoToDomain));
	}

	async function create(task: Task) {
		tasks.push(mapDomainToDao(task));
		return ok(task);
	}

	async function update(task: Task) {
		const index = tasks.findIndex((t) => t.id === task.id);
		if (index === -1) {
			return err(TASK_ERROR.NOT_FOUND);
		}
		tasks[index] = mapDomainToDao(task);
		return ok(task);
	}

	async function _delete(id: string) {
		const index = tasks.findIndex((task) => task.id === id);
		if (index === -1) {
			return err(TASK_ERROR.NOT_FOUND);
		}
		tasks.splice(index, 1);
		return ok(null);
	}

	return { get, listAll, create, update, delete: _delete };
}
