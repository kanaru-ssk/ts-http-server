# ts-http-server

TypeScript で HTTP サーバーを実装するサンプルリポジトリ。

## ディレクトリ構成

```
app/
  index.ts          ルーティング
  http/
    factory.ts      HTTP 層の Env の型と、ハンドラ・middleware を作る関数
    handlers/       Hono が Context を渡して呼び、レスポンスを返すハンドラ（ルート、エラー）
    middleware/     middleware
  models/<entity>/  ドメインのモデル、エラーコード、D1 へのアクセス
  testing/          テスト用のヘルパー
db/
  migrations/       マイグレーション
  seeds/            開発用の初期データ
  schema.sql        すべてのマイグレーションを適用した後のスキーマ
```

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

ログインできるかどうかは、Cloudflare Access のポリシーだけで決まる。
API はリクエストごとに `users` テーブルを参照せず、Access の `user_uuid` をそのまま `userId` として使う。

ユーザーを追加するときは、管理者が次の両方を行う。

1. Cloudflare Access のポリシーで、ユーザーを許可する
2. `users` テーブルに、Access の `user_uuid` を `id` として登録する

`tasks.user_id` は `users.id` を外部キーで参照している。そのため、`users` に登録していないユーザーが task を作ろうとすると、外部キー制約に違反してエラー（500）になる。

`user_uuid` は、ユーザーが一度 Access でログインした後に、Zero Trust ダッシュボードのユーザー一覧で確認できる。
開発サーバーでは、`cloudflare.config.ts` の `access.dev` の `user_uuid` が使われ、`npm run db:seed` で同じ id のユーザーが登録される。

## エラー応答

エラーは `{ "error": "<エラーコード>" }` の形で返す。

`INVALID_TASK_NAME` や `TASK_NOT_FOUND` のようなエラーコードは、ドメインの知識として `app/models/<entity>/error.ts` に定義し、API の応答にもそのまま使う。
エラーコードは API の契約の一部なので、値を変えると破壊的変更になる。
HTTP のステータスへの変換は HTTP 層で行う。
