import type { ErrorHandler } from "hono";
import { HTTPException } from "hono/http-exception";
import z from "zod";

const validationCauseSchema = z.object({
  issues: z.array(z.object({ issues: z.array(z.object({ message: z.string() })) })),
});

const getErrorCode = (err: HTTPException) => {
  if (err.status >= 500) {
    return "INTERNAL_SERVER_ERROR";
  }
  const cause = validationCauseSchema.safeParse(err.cause);
  return cause.data?.issues[0]?.issues[0]?.message ?? err.message;
};

export const errorHandler: ErrorHandler = (err, c) => {
  console.error(err);
  if (err instanceof HTTPException) {
    return c.json({ error: getErrorCode(err) }, err.status);
  }
  return c.json({ error: "INTERNAL_SERVER_ERROR" }, 500);
};
