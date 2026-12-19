import { taskSchema, type TaskId } from "./task.ts";

export type TaskRow = {
  id: number;
  account_id: number;
  account_name: string;
  category_id: number | null;
  category_name: string | null;
  transfer_id: string | null;
  /** 振替の相手側の口座 */
  counter_account_id: number | null;
  counter_account_name: string | null;
  date: string;
  amount: number;
  memo: string | null;
};

export const selectTask = async (db: D1Database, id: TaskId) => {
  const row = await db
    .prepare(
      "SELECT id, name, status, created_at as createdAt, updated_at as updatedAt FROM tasks WHERE id = ?;",
    )
    .bind(id)
    .first();

  return taskSchema.parse(row);
};
