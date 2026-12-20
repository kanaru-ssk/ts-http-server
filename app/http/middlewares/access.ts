import { HTTPException } from "hono/http-exception";
import z from "zod";
import { createAuthedMiddleware } from "../../factory.ts";
import { selectUserByEmail } from "../../models/user/repository.ts";
import { emailSchema } from "../../models/email/email.ts";

const identitySchema = z.object({ email: emailSchema });

/**
 * Cloudflare Access で認証され、users に登録済みのユーザーだけを通す。
 * Access 側でも、許可したメールアドレスだけがアクセスできるように設定しておく前提。
 *
 * ctx.access は、Access が認証したリクエストにだけ Workers のランタイムが設定する。
 * 開発サーバーでは cloudflare.config.ts の access.dev の値が入る。
 */
export const accessMiddleware = createAuthedMiddleware(async (c, next) => {
  const identity = identitySchema.safeParse(await c.executionCtx.access?.getIdentity());
  if (!identity.success) {
    throw new HTTPException(401, { message: "UNAUTHORIZED", cause: identity.error });
  }
  const user = await selectUserByEmail(c.env.DB, identity.data.email);
  if (!user) {
    throw new HTTPException(403, { message: "USER_NOT_REGISTERED" });
  }
  c.set("user", user);
  await next();
});
