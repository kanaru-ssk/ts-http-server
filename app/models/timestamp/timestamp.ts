import * as z from "zod";

export const unixTimestampMsSchema = z.int().min(0).brand("UnixTimestampMs");

export type UnixTimestampMs = z.infer<typeof unixTimestampMsSchema>;

export const now = () => unixTimestampMsSchema.parse(Date.now());
