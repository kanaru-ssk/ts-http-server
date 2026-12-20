import z from "zod";

export const unixTimestampMsSchema = z.int().min(0).brand("UnixTimestampMs");

export type UnixTimestampMs = z.infer<typeof unixTimestampMsSchema>;

export const now = () => unixTimestampMsSchema.parse(Date.now());

export const unixTimestampToDate = z.codec(unixTimestampMsSchema, z.date(), {
  decode: (unixTimestamp) => new Date(unixTimestamp),
  encode: (date) => unixTimestampMsSchema.parse(date.getTime()),
});
