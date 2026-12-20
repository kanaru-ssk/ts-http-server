import { userSchema } from "./user.ts";

export const selectUserByEmail = async (db: D1Database, email: string) => {
  const row = await db
    .prepare(
      "SELECT id, email, name, created_at AS createdAt, updated_at AS updatedAt FROM users WHERE email = ?",
    )
    .bind(email)
    .first();

  return row ? userSchema.parse(row) : null;
};
