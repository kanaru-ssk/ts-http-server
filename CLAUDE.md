# CLAUDE.md

構成と設計方針は [README.md](README.md) を参照。

- 確認は `npm run check` と `npm test`。どちらも `.cloudflare/types`（`Env` 型）を再生成するので、バインディングの型は手で書かない。
- 動作は `npm run dev` ではなく、Hono CLI（`npx hono request` / `npx hono batch`）で確認する。先に `npm run db:migrate:local` と `npm run db:seed:local` を実行する。
- `deploy` と `db:migrate:remote` は本番に触れるので、頼まれない限り実行しない。
- `cf` CLI を使う。wrangler の設定ファイルは追加しない。
- スキーマを変えるときは、`npm run db:new <name>` のマイグレーションと `db/schema.sql` の両方を更新する。適用済みのマイグレーションは変更しない。
- コメントには、コードから読み取れない理由や制約だけを書く。
