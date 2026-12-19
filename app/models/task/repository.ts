import { taskSchema, type TaskId } from "./task.ts";

export const selectTask = async (db: D1Database, id: TaskId) => {
  const row = await db
    .prepare(
      "SELECT id, name, status, created_at as createdAt, updated_at as updatedAt FROM tasks WHERE id = ?;",
    )
    .bind(id)
    .first();

  return row ? taskSchema.parse(row) : null;
};
