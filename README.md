# ts-http-server

TypeScript で HTTP サーバー（JSON API と、JSX の SSR による画面）を実装するサンプルリポジトリ。

## ディレクトリ構成

```
app/
  index.ts          Worker のエントリーポイント
  http/
    app.ts          Hono のアプリ。middleware とルートを組み立てる
    factory.ts      HTTP 層の Env の型と、ハンドラ・middleware を作る関数
    handlers/       Hono が Context を渡して呼び、レスポンスを返すハンドラ（ルート、エラー）。1 エンドポイント 1 ファイル（例: task/get.ts）。画面は page/ に置く
    views/          画面の JSX と CSS。props を受け取って表示するだけで、データは読まない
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
npm ci
npm run db:migrate:local
npm run db:seed:local
npm run dev
```

```
curl -X POST localhost:5173/api/v1/task/get -H 'Content-Type: application/json' -d '{"id":"00000000-0000-0000-0000-000000000000"}'
```

静的解析は `npm run check`（自動修正は `npm run fix`）、テストは `npm test`、マイグレーションの作成は `npm run db:new <name>` で行う。

## 雛形として使う

複製したら、次の値を書き換える。

- `package.json`: `name` と `config.d1DatabaseId`
- `cloudflare.config.ts`: `name`、`domains`、`access.dev.aud`、D1 の `name`、`RATE_LIMITER` の `namespace`
- この README

GitHub では、次の設定をする。

- Actions の secrets に `CLOUDFLARE_API_TOKEN` と `CLOUDFLARE_ACCOUNT_ID` を登録する
- main のルールセットで `test` の成功を必須にし、リポジトリの設定で auto-merge を許可する（Dependabot の PR の自動マージに使う）

## デプロイ

main に push すると、GitHub Actions がテスト、本番の D1 へのマイグレーション、デプロイを順に行う。
`workers.dev` では公開しないため、`domains` を指定するまで外部からはアクセスできない。
`domains` を指定する前に、そのドメインを Cloudflare Access で保護する。

Dependabot の minor と patch の更新は、テストが通れば自動でマージされ、そのままデプロイされる。

## ユーザーの追加

ログインできるかどうかは、Cloudflare Access のポリシーだけで決まる。
API はリクエストごとに `users` テーブルを参照せず、Access の `user_uuid` をそのまま `userId` として使う。

ユーザーを追加するときは、管理者が次の両方を行う。

1. Cloudflare Access のポリシーで、ユーザーを許可する
2. `users` テーブルに、Access の `user_uuid` を `id` として登録する

`tasks.user_id` は `users.id` を外部キーで参照している。そのため、`users` に登録していないユーザーが task を作ろうとすると、外部キー制約に違反してエラー（500）になる。

`user_uuid` は、ユーザーが一度 Access でログインした後に、Zero Trust ダッシュボードのユーザー一覧で確認できる。
開発サーバーでは、`cloudflare.config.ts` の `access.dev` の `user_uuid` が使われ、`npm run db:seed:local` で同じ id のユーザーが登録される。

## エラー応答

`/api/` 以下のエラーは `{ "error": "<エラーコード>" }` の形で返す。それ以外は HTML のエラーページで返す。

`INVALID_TASK_NAME` や `TASK_NOT_FOUND` のようなエラーコードは、ドメインの知識として `app/models/<entity>/error.ts` に定義し、API の応答にもそのまま使う。
エラーコードは API の契約の一部なので、値を変えると破壊的変更になる。
HTTP のステータスへの変換は HTTP 層で行う。
