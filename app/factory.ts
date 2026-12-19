import { createFactory } from "hono/factory";
import type { Context } from "hono";

export const { defineHandler } = createFactory<AppEnv>();

export type AppEnv = { Bindings: Env };

export type AppContext = Context<AppEnv>;
