import { createFactory } from "hono/factory";
import type { UserId } from "../models/user/user.ts";

export type AppEnv = { Bindings: Env };

/** accessMiddleware を通ったルート用 */
export type AuthedEnv = AppEnv & { Variables: { userId: UserId } };

export const { defineHandler, defineMiddleware } = createFactory<AppEnv>();

export const { defineMiddleware: defineAuthedMiddleware, defineHandler: defineAuthedHandler } =
  createFactory<AuthedEnv>();
