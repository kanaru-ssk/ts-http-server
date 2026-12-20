import { userSchema, type UserId } from "./user.ts";

export const selectUser = async (db: D1Database, id: UserId) => {
  const row = await db
    .prepare(
      "SELECT id, name, created_at AS createdAt, updated_at AS updatedAt FROM users WHERE id = ?",
    )
    .bind(id)
    .first();

  return row ? userSchema.parse(row) : null;
};
