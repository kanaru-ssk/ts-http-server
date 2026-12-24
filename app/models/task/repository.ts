import type { UnixTimestampMs } from "../timestamp/timestamp.ts";
import type { UserId } from "../user/user.ts";
import {
  taskSchema,
  type Task,
  type TaskId,
  type TaskListCursor,
  type TaskName,
  type TaskStatus,
} from "./task.ts";

// 取得・更新・削除は、userId のユーザーの task だけを対象にする。

const TASK_COLUMNS =
  "id, user_id AS userId, name, status, created_at AS createdAt, updated_at AS updatedAt";

export const selectTask = async (db: D1Database, userId: UserId, id: TaskId) => {
  const row = await db
    .prepare(`SELECT ${TASK_COLUMNS} FROM tasks WHERE id = ? AND user_id = ?`)
    .bind(id, userId)
    .first();

  return row ? taskSchema.parse(row) : null;
};

/** 新しい順に最大 limit 件返す。続きがあれば nextCursor を返し、なければ null を返す。 */
export const selectTasks = async (
  db: D1Database,
  userId: UserId,
  { limit, cursor }: { limit: number; cursor?: TaskListCursor | undefined },
) => {
  // 続きがあるかを調べるため、1 件多く取得する。
  const { results } = await (
    cursor
      ? db
          .prepare(
            `SELECT ${TASK_COLUMNS} FROM tasks WHERE user_id = ? AND (created_at, id) < (?, ?)
             ORDER BY created_at DESC, id DESC LIMIT ?`,
          )
          .bind(userId, cursor.createdAt, cursor.id, limit + 1)
      : db
          .prepare(
            `SELECT ${TASK_COLUMNS} FROM tasks WHERE user_id = ?
             ORDER BY created_at DESC, id DESC LIMIT ?`,
          )
          .bind(userId, limit + 1)
  ).all();

  const tasks = results.slice(0, limit).map((row) => taskSchema.parse(row));
  const last = tasks.at(-1);
  const nextCursor: TaskListCursor | null =
    results.length > limit && last ? { createdAt: last.createdAt, id: last.id } : null;
  return { tasks, nextCursor };
};

export const insertTask = async (db: D1Database, task: Task) => {
  await db
    .prepare(
      "INSERT INTO tasks (id, user_id, name, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
    )
    .bind(task.id, task.userId, task.name, task.status, task.createdAt, task.updatedAt)
    .run();
};

/** 更新後の task を返す。該当する task がなければ null を返す。 */
export const updateTask = async (
  db: D1Database,
  userId: UserId,
  task: { id: TaskId; name: TaskName; status: TaskStatus; updatedAt: UnixTimestampMs },
) => {
  const row = await db
    .prepare(
      `UPDATE tasks SET name = ?, status = ?, updated_at = ? WHERE id = ? AND user_id = ?
       RETURNING ${TASK_COLUMNS}`,
    )
    .bind(task.name, task.status, task.updatedAt, task.id, userId)
    .first();

  return row ? taskSchema.parse(row) : null;
};

/** 削除できたら true、該当する task がなければ false を返す。 */
export const deleteTask = async (db: D1Database, userId: UserId, id: TaskId) => {
  const { meta } = await db
    .prepare("DELETE FROM tasks WHERE id = ? AND user_id = ?")
    .bind(id, userId)
    .run();

  return meta.changes > 0;
};
