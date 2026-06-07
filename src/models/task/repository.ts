import { err, ok } from "@/lib/result";
import { TASK_ERROR } from "./error";
import { type Task, type TaskId, type TaskStatus, taskSchema } from "./model";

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
	const validTasks: Task[] = [];
	for (const row of rows) {
		const parsed = taskSchema.safeParse({
			id: row.id,
			title: row.title,
			status: row.status as TaskStatus,
			createdAt: new Date(row.created_at),
			updatedAt: new Date(row.updated_at),
		});
		if (parsed.success) {
			validTasks.push(parsed.data);
		} else {
			console.warn(
				`Skipping malformed database row (ID: ${row.id}):`,
				parsed.error,
			);
		}
	}
	return ok(validTasks);
}

export async function getTaskRepository(db: D1Database, id: TaskId) {
	try {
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
	} catch (error) {
		console.error("Database error in getTaskRepository:", error);
		return err(TASK_ERROR.INTERNAL_SERVER_ERROR);
	}
}

export async function listAllTaskRepository(db: D1Database) {
	try {
		const { results } = await db
			.prepare("SELECT id, title, status, created_at, updated_at FROM tasks")
			.all<TaskRow>();

		return parseTaskRows(results);
	} catch (error) {
		console.error("Database error in listAllTaskRepository:", error);
		return err(TASK_ERROR.INTERNAL_SERVER_ERROR);
	}
}

export async function createTaskRepository(db: D1Database, task: Task) {
	try {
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
	} catch (error) {
		console.error("Database error in createTaskRepository:", error);
		return err(TASK_ERROR.INTERNAL_SERVER_ERROR);
	}
}

export async function updateTaskRepository(db: D1Database, task: Task) {
	try {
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
	} catch (error) {
		console.error("Database error in updateTaskRepository:", error);
		return err(TASK_ERROR.INTERNAL_SERVER_ERROR);
	}
}

export async function deleteTaskRepository(db: D1Database, id: TaskId) {
	try {
		const result = await db
			.prepare("DELETE FROM tasks WHERE id = ?")
			.bind(id)
			.run();
		if (result.meta.changes === 0) {
			return err(TASK_ERROR.NOT_FOUND);
		}
		return ok(null);
	} catch (error) {
		console.error("Database error in deleteTaskRepository:", error);
		return err(TASK_ERROR.INTERNAL_SERVER_ERROR);
	}
}
