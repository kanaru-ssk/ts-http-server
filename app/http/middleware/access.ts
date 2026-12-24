import { HTTPException } from "hono/http-exception";
import * as z from "zod";
import { defineAuthedMiddleware } from "../factory.ts";
import { userIdSchema } from "../../models/user/user.ts";

const identitySchema = z.object({ user_uuid: userIdSchema });

/**
 * 認可は Access のポリシーに任せ、users は参照しない。
 * ctx.access は、Access が認証したリクエストにだけ付く。開発時は cloudflare.config.ts の access.dev の値になる。
 */
export const accessMiddleware = defineAuthedMiddleware(async (c, next) => {
  const identity = identitySchema.safeParse(await c.executionCtx.access?.getIdentity());
  if (!identity.success) {
    throw new HTTPException(401, { message: "UNAUTHORIZED", cause: identity.error });
  }
  c.set("userId", identity.data.user_uuid);
  await next();
});
