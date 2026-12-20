import { createFactory } from "hono/factory";
import type { UserId } from "../models/user/user.ts";

/** 認証を必要としないルートの Env */
export type AppEnv = { Bindings: Env };

/** accessMiddleware を通ったルートの Env */
export type AuthedEnv = AppEnv & { Variables: { userId: UserId } };

export const { defineHandler } = createFactory<AppEnv>();

export const { createMiddleware: createAuthedMiddleware, defineHandler: defineAuthedHandler } =
  createFactory<AuthedEnv>();
