import { HTTPException } from "hono/http-exception";
import z from "zod";
import { createAuthedMiddleware } from "../../factory.ts";
import { selectUser } from "../../models/user/repository.ts";
import { userIdSchema } from "../../models/user/user.ts";

const identitySchema = z.object({ user_uuid: userIdSchema });

/**
 * Cloudflare Access で認証され、users に登録済みのユーザーだけを通す。
 * ユーザーは、メールアドレスと違って変わらない Access の user_uuid で特定する。
 * Access 側でも、許可したユーザーだけがアクセスできるように設定しておく前提。
 *
 * ctx.access は、Access が認証したリクエストにだけ Workers のランタイムが設定する。
 * 開発サーバーでは cloudflare.config.ts の access.dev の値が入る。
 */
export const accessMiddleware = createAuthedMiddleware(async (c, next) => {
  const identity = identitySchema.safeParse(await c.executionCtx.access?.getIdentity());
  if (!identity.success) {
    throw new HTTPException(401, { message: "UNAUTHORIZED", cause: identity.error });
  }
  const user = await selectUser(c.env.DB, identity.data.user_uuid);
  if (!user) {
    throw new HTTPException(403, { message: "USER_NOT_REGISTERED" });
  }
  c.set("user", user);
  await next();
});
