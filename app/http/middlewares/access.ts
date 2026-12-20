import { HTTPException } from "hono/http-exception";
import z from "zod";
import { createAuthedMiddleware } from "../../factory.ts";
import { userIdSchema } from "../../models/user/user.ts";

const identitySchema = z.object({ user_uuid: userIdSchema });

/**
 * Cloudflare Access で認証されたユーザーだけを通し、Access の user_uuid を userId として context に入れる。
 * ユーザーは、メールアドレスと違って変わらない Access の user_uuid で特定する。
 *
 * 認可は Access のポリシーに任せ、ここでは users を参照しない。
 * Access で許可したユーザーは、管理者が users にも登録しておく運用を前提とする。
 *
 * ctx.access は、Access が認証したリクエストにだけ Workers のランタイムが設定する。
 * 開発サーバーでは cloudflare.config.ts の access.dev の値が入る。
 */
export const accessMiddleware = createAuthedMiddleware(async (c, next) => {
  const identity = identitySchema.safeParse(await c.executionCtx.access?.getIdentity());
  if (!identity.success) {
    throw new HTTPException(401, { message: "UNAUTHORIZED", cause: identity.error });
  }
  c.set("userId", identity.data.user_uuid);
  await next();
});
