import { env } from "cloudflare:workers";

export const insertUser = (user: { id: string; email: string }) =>
  env.DB.prepare(
    "INSERT INTO users (id, email, name, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
  )
    .bind(user.id, user.email, user.email, 1000, 1000)
    .run();
