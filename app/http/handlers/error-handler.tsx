import type { Context, ErrorHandler } from "hono";
import { HTTPException } from "hono/http-exception";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import z from "zod";
import { ErrorPage } from "../views/pages/error.tsx";

const validationCauseSchema = z.object({
  issues: z.array(z.object({ issues: z.array(z.object({ message: z.string() })) })),
});

const ERROR_CODE = /^[A-Z][A-Z0-9_]*$/;

/** Hono や zod の既定メッセージなど、エラーコードでないものはステータスに応じたコードにする */
const toErrorCode = (message: string, status: number) => {
  if (ERROR_CODE.test(message)) {
    return message;
  }
  switch (status) {
    case 400:
      return "INVALID_REQUEST";
    case 403:
      return "FORBIDDEN";
    default:
      return `HTTP_${status}`;
  }
};

const getErrorCode = (err: HTTPException) => {
  if (err.status >= 500) {
    return "INTERNAL_SERVER_ERROR";
  }
  const cause = validationCauseSchema.safeParse(err.cause);
  const message = cause.data?.issues[0]?.issues[0]?.message ?? err.message;
  return toErrorCode(message, err.status);
};

/** API には JSON、画面には HTML で返す */
const respond = (c: Context, status: ContentfulStatusCode, error: string) =>
  c.req.path.startsWith("/api/")
    ? c.json({ error }, status)
    : c.html(<ErrorPage status={status} error={error} />, status);

export const errorHandler: ErrorHandler = (err, c) => {
  if (err instanceof HTTPException) {
    const error = getErrorCode(err);
    if (err.status >= 500) {
      console.error(err);
    } else {
      // クライアント側の誤りなので、スタックトレースは残さない。
      console.warn({ status: err.status, error, method: c.req.method, path: c.req.path });
    }
    return respond(c, err.status, error);
  }
  console.error(err);
  return respond(c, 500, "INTERNAL_SERVER_ERROR");
};
