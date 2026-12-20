# ts-http-server

TypeScript で HTTP サーバーを実装するサンプルリポジトリ。

## 開発環境の準備

```
npm run db:migrate
npm run db:seed
npm run dev
```

```
curl -X POST localhost:5173/api/v1/task/get -H 'Content-Type: application/json' -d '{"id":"00000000-0000-0000-0000-000000000000"}'
```

## ユーザーの追加

ログインできるのは、次の両方を満たすユーザーだけ。

1. Cloudflare Access のポリシーで許可されている
2. `users` テーブルに、Access の `user_uuid` を `id` として登録されている

`user_uuid` は、ユーザーが一度 Access でログインした後に、Zero Trust ダッシュボードのユーザー一覧で確認できる。
開発サーバーでは、`cloudflare.config.ts` の `access.dev` の `user_uuid` が使われ、`npm run db:seed` で同じ id のユーザーが登録される。

## エラー応答

エラーは `{ "error": "<エラーコード>" }` の形で返す。

`INVALID_TASK_NAME` や `TASK_NOT_FOUND` のようなエラーコードは、ドメインの知識として `app/models/<entity>/error.ts` に定義し、API の応答にもそのまま使う。
エラーコードは API の契約の一部なので、値を変えると破壊的変更になる。
HTTP のステータスへの変換は HTTP 層で行う。
