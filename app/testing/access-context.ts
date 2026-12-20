import { createExecutionContext } from "cloudflare:test";

/** Cloudflare Access で認証されたリクエストの ExecutionContext を作る。identity を省略すると未認証になる。 */
export const createAccessContext = (identity?: CloudflareAccessIdentity): ExecutionContext =>
  Object.defineProperty(createExecutionContext(), "access", {
    value: identity && { aud: "test-aud", getIdentity: async () => identity },
  });
