import { createFactory } from "hono/factory";
import type { User } from "./models/user/user.ts";

/** 認証を必要としないルートの Env */
export type AppEnv = { Bindings: Env };

/** accessMiddleware を通ったルートの Env */
export type AuthedEnv = AppEnv & { Variables: { user: User } };

export const { defineHandler } = createFactory<AppEnv>();

export const { createMiddleware: createAuthedMiddleware, defineHandler: defineAuthedHandler } =
  createFactory<AuthedEnv>();
