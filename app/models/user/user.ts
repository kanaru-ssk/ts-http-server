import z from "zod";
import { unixTimestampMsSchema } from "../timestamp/timestamp";
import { emailSchema } from "../email/email";

export const userIdSchema = z.uuid("INVALID_USER_ID").brand("UserId");

export type UserId = z.infer<typeof userIdSchema>;

export const userSchema = z
  .object({
    id: userIdSchema,
    email: emailSchema,
    name: z.string(),
    createdAt: unixTimestampMsSchema,
    updatedAt: unixTimestampMsSchema,
  })
  .brand("User");

export type User = z.infer<typeof userSchema>;
