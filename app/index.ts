import app from "./http/app.ts";

/**
 * Worker のエントリーポイント。
 * Cron や Queue などのイベントを扱うときは、ここにハンドラを追加する。
 */
export default {
  fetch: app.fetch,
} satisfies ExportedHandler<Env>;
