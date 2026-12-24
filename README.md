# ts-http-server

TypeScript で HTTP サーバーを実装するサンプルリポジトリ。

## ディレクトリ構成

```
app/
  index.ts          Worker のエントリーポイント
  http/
    app.ts          Hono のアプリ。middleware とルートを組み立てる
    factory.ts      HTTP 層の Env の型と、ハンドラ・middleware を作る関数
    handlers/       Hono が Context を渡して呼び、レスポンスを返すハンドラ（ルート、エラー）。1 エンドポイント 1 ファイル（例: task/get.ts）
    middleware/     middleware
  models/<entity>/  エンティティごとのモデル（下記）
  testing/          テスト用のヘルパー
db/
  migrations/       マイグレーション
  seeds/            開発用の初期データ
  schema.sql        すべてのマイグレーションを適用した後のスキーマ
```

### models

`models/<entity>/` には、エンティティのモデルと、そのエンティティに関する外部とのやり取りを置く。
D1 や外部 API を interface で隠さず、Hono や D1 の公式ドキュメントの書き方をそのまま使う。
その代わり、何と通信するかでファイルを分ける。

```
models/task/
  task.ts           スキーマ、型、ドメインのルール（newTask など）。外部と通信しない
  error.ts          エラーコード
  repository.ts     D1 とのやり取り
  <service>.ts      外部 API とのやり取り（例: slack.ts）
```

- `<entity>.ts` は外部と通信しない。DB や外部 API なしでテストできる状態を保つ。
- 外部 API のファイルは、`client.ts` のような汎用的な名前ではなく、相手の名前にする。
- D1 や外部 API から受け取った値は、スキーマで parse してからモデルの型で返す。
- 複数のエンティティにまたがる外部 API は、`models/<service>/` として独立させる。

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

## 一覧のページング

`POST /api/v1/task/list` は、新しい順に `limit` 件（既定は 50、最大 100）を返す。
続きがあれば `nextCursor` を返すので、次のリクエストの `cursor` にそのまま渡す。続きがなければ `null` を返す。

## エラー応答

エラーは `{ "error": "<エラーコード>" }` の形で返す。

`INVALID_TASK_NAME` や `TASK_NOT_FOUND` のようなエラーコードは、ドメインの知識として `app/models/<entity>/error.ts` に定義し、API の応答にもそのまま使う。
エラーコードは API の契約の一部なので、値を変えると破壊的変更になる。
HTTP のステータスへの変換は HTTP 層で行う。
