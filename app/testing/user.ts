import { env } from "cloudflare:workers";

export const insertUser = (user: { id: string }) =>
  env.DB.prepare("INSERT INTO users (id, name, created_at, updated_at) VALUES (?, ?, ?, ?)")
    .bind(user.id, "test", 1000, 1000)
    .run();
