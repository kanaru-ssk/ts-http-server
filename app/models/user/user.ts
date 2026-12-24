import z from "zod";
import { unixTimestampMsSchema } from "../timestamp/timestamp.ts";

/** Cloudflare Access の user_uuid をそのまま使う。 */
export const userIdSchema = z.uuid("INVALID_USER_ID").toLowerCase().brand("UserId");

export type UserId = z.infer<typeof userIdSchema>;

export const userSchema = z
  .object({
    id: userIdSchema,
    name: z.string(),
    createdAt: unixTimestampMsSchema,
    updatedAt: unixTimestampMsSchema,
  })
  .brand("User");

export type User = z.infer<typeof userSchema>;
