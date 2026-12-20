import z from "zod";

export const emailSchema = z.email().toLowerCase();

export type Email = z.infer<typeof emailSchema>;
