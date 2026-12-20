import { createFactory } from "hono/factory";
import type { Context } from "hono";
import type { User } from "./models/user/user.ts";

export const { createMiddleware, defineHandler } = createFactory<AppEnv>();

export type AppEnv = { Bindings: Env; Variables: { user: User } };

export type AppContext = Context<AppEnv>;
