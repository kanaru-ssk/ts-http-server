import { taskSchema, type Task, type TaskId, type TaskName, type TaskStatus } from "./task.ts";

const TASK_COLUMNS = "id, name, status, created_at AS createdAt, updated_at AS updatedAt";

export const selectTask = async (db: D1Database, id: TaskId) => {
  const row = await db.prepare(`SELECT ${TASK_COLUMNS} FROM tasks WHERE id = ?`).bind(id).first();

  return row ? taskSchema.parse(row) : null;
};

/** 新しい順に返す。 */
export const selectTasks = async (db: D1Database) => {
  const { results } = await db
    .prepare(`SELECT ${TASK_COLUMNS} FROM tasks ORDER BY created_at DESC, id`)
    .all();

  return results.map((row) => taskSchema.parse(row));
};

export const insertTask = async (db: D1Database, task: Task) => {
  await db
    .prepare("INSERT INTO tasks (id, name, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?)")
    .bind(task.id, task.name, task.status, task.createdAt, task.updatedAt)
    .run();
};

/** 更新後の task を返す。該当する task がなければ null を返す。 */
export const updateTask = async (
  db: D1Database,
  task: { id: TaskId; name: TaskName; status: TaskStatus; updatedAt: number },
) => {
  const row = await db
    .prepare(
      `UPDATE tasks SET name = ?, status = ?, updated_at = ? WHERE id = ? RETURNING ${TASK_COLUMNS}`,
    )
    .bind(task.name, task.status, task.updatedAt, task.id)
    .first();

  return row ? taskSchema.parse(row) : null;
};

/** 削除できたら true、該当する task がなければ false を返す。 */
export const deleteTask = async (db: D1Database, id: TaskId) => {
  const { meta } = await db.prepare("DELETE FROM tasks WHERE id = ?").bind(id).run();

  return meta.changes > 0;
};
