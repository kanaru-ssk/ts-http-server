import * as z from "zod";
import { defineHandler } from "../factory.ts";

export const healthHandler = defineHandler({
  response: z.object({ status: z.literal("ok") }),
})(() => ({ status: "ok" as const }));
