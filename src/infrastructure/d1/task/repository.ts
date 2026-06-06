import type { Status, Task } from "@/domain/task/entity";
import { TASK_ERROR, type TaskError } from "@/domain/task/error";
import type { TaskRepository } from "@/domain/task/repository";
import { err, ok, type Result } from "@/lib/result";

type TaskRow = {
	id: string;
	title: string;
	status: string;
	created_at: string;
	updated_at: string;
};

function mapRowToDomain(row: TaskRow): Task {
	return {
		id: row.id,
		title: row.title,
		status: row.status as Status,
		createdAt: new Date(row.created_at),
		updatedAt: new Date(row.updated_at),
	};
}

export function newD1TaskRepository(db: D1Database): TaskRepository {
	async function get(id: string): Promise<Result<Task, TaskError>> {
		const row = await db
			.prepare(
				"SELECT id, title, status, created_at, updated_at FROM tasks WHERE id = ?",
			)
			.bind(id)
			.first<TaskRow>();
		if (!row) {
			return err(TASK_ERROR.NOT_FOUND);
		}
		return ok(mapRowToDomain(row));
	}

	async function listAll(): Promise<Result<Task[], TaskError>> {
		const { results } = await db
			.prepare("SELECT id, title, status, created_at, updated_at FROM tasks")
			.all<TaskRow>();
		return ok(results.map(mapRowToDomain));
	}

	async function create(task: Task): Promise<Result<Task, TaskError>> {
		await db
			.prepare(
				"INSERT INTO tasks (id, title, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
			)
			.bind(
				task.id,
				task.title,
				task.status,
				task.createdAt.toISOString(),
				task.updatedAt.toISOString(),
			)
			.run();
		return ok(task);
	}

	async function update(task: Task): Promise<Result<Task, TaskError>> {
		const result = await db
			.prepare(
				"UPDATE tasks SET title = ?, status = ?, updated_at = ? WHERE id = ?",
			)
			.bind(task.title, task.status, task.updatedAt.toISOString(), task.id)
			.run();
		if (result.meta.changes === 0) {
			return err(TASK_ERROR.NOT_FOUND);
		}
		return ok(task);
	}

	async function _delete(id: string): Promise<Result<null, TaskError>> {
		const result = await db
			.prepare("DELETE FROM tasks WHERE id = ?")
			.bind(id)
			.run();
		if (result.meta.changes === 0) {
			return err(TASK_ERROR.NOT_FOUND);
		}
		return ok(null);
	}

	return { get, listAll, create, update, delete: _delete };
}
