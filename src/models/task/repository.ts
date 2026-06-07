import { err, ok, type Result } from "@/lib/result";
import { TASK_ERROR, type TaskError } from "./error";
import { type Task, type TaskStatus, taskSchema } from "./model";

export interface TaskRepository {
	get: (id: string) => Promise<Result<Task, TaskError>>;
	listAll: () => Promise<Result<Task[], TaskError>>;

	create: (task: Task) => Promise<Result<Task, TaskError>>;
	update: (task: Task) => Promise<Result<Task, TaskError>>;
	delete: (id: string) => Promise<Result<null, TaskError>>;
}

type TaskRow = {
	id: string;
	title: string;
	status: string;
	created_at: string;
	updated_at: string;
};

function parseTaskRow(row: TaskRow) {
	const parsed = taskSchema.safeParse({
		id: row.id,
		title: row.title,
		status: row.status as TaskStatus,
		createdAt: new Date(row.created_at),
		updatedAt: new Date(row.updated_at),
	});
	if (!parsed.success) {
		return err(TASK_ERROR.INVALID_TASK);
	}
	return ok(parsed.data);
}

function parseTaskRows(rows: TaskRow[]) {
	const mapped = rows.map((row) => ({
		id: row.id,
		title: row.title,
		status: row.status as TaskStatus,
		createdAt: new Date(row.created_at),
		updatedAt: new Date(row.updated_at),
	}));
	const parsed = taskSchema.array().safeParse(mapped);
	if (!parsed.success) {
		return err(TASK_ERROR.INVALID_TASK);
	}
	return ok(parsed.data);
}

export async function getTaskRepository(db: D1Database, id: string) {
	const row = await db
		.prepare(
			"SELECT id, title, status, created_at, updated_at FROM tasks WHERE id = ?",
		)
		.bind(id)
		.first<TaskRow>();
	if (!row) {
		return err(TASK_ERROR.NOT_FOUND);
	}
	return parseTaskRow(row);
}

export async function listAllTaskRepository(db: D1Database) {
	const { results } = await db
		.prepare("SELECT id, title, status, created_at, updated_at FROM tasks")
		.all<TaskRow>();

	return parseTaskRows(results);
}

export async function createTaskRepository(db: D1Database, task: Task) {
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

export async function updateTaskRepository(db: D1Database, task: Task) {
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

export async function deleteTaskRepository(db: D1Database, id: string) {
	const result = await db
		.prepare("DELETE FROM tasks WHERE id = ?")
		.bind(id)
		.run();
	if (result.meta.changes === 0) {
		return err(TASK_ERROR.NOT_FOUND);
	}
	return ok(null);
}
