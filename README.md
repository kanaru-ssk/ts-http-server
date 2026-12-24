# ts-http-server

Cloudflare Workers と Hono で、JSON API と画面（JSX の SSR）を作るプロジェクトの雛形。

## 開発

```sh
npm ci
npm run db:migrate:local
npm run db:seed:local
npm run dev
```

```sh
npm run check         # 静的解析（自動修正は npm run fix）
npm test
npm run db:new <name> # マイグレーションの作成。db/schema.sql も更新する
```

## 構成

```
app/
  index.ts          Worker のエントリーポイント。Cron や Queue のハンドラもここに追加する
  http/
    app.ts          middleware とルートの一覧
    factory.ts      Env の型と、ハンドラ・middleware を作る関数
    handlers/       1 エンドポイント 1 ファイル。画面は page/ に置く
    middleware/
    views/          画面の JSX と CSS。データは読まない
  models/<entity>/
    <entity>.ts     スキーマ、型、ドメインのルール。外部と通信しない
    error.ts        エラーコード
    repository.ts   D1 とのやり取り
    <service>.ts    外部 API とのやり取り（例: slack.ts）
  testing/          テスト用のヘルパー
db/
  migrations/
  seeds/            開発用の初期データ
  schema.sql        全マイグレーション適用後のスキーマ
```

- D1 や外部 API は interface で隠さず、公式ドキュメントの書き方をそのまま使う。
- D1 や外部 API から受け取った値は、スキーマで parse してから返す。
- 複数のエンティティにまたがる外部 API は、`models/<service>/` に置く。

## エラー応答

`/api/` 以下は `{ "error": "<エラーコード>" }`、それ以外は HTML で返す。

## 認証とユーザーの追加

認証と認可は Cloudflare Access に任せ、Access の `user_uuid` を `userId` として使う。
ユーザーを追加するときは、次の両方を行う。

1. Access のポリシーで許可する
2. `users` テーブルに、`user_uuid` を `id` として登録する

`user_uuid` は、本人が一度ログインした後に、Zero Trust ダッシュボードのユーザー一覧で確認できる。
2 を忘れると、外部キー制約により task の作成が 500 になる。

## デプロイ

main に push すると、GitHub Actions がテスト、D1 のマイグレーション、デプロイを順に行う。
Dependabot の minor と patch の更新は、テストが通れば自動でマージされ、デプロイされる。

## 雛形として使う

1. 次の値を書き換える
   - `package.json`: `name`、`config.d1DatabaseId`（`npx cf d1 create --name <name>` で作成した DB の `uuid`）
   - `cloudflare.config.ts`: `name`、`access.dev.aud`、D1 の `name`、`RATE_LIMITER` の `namespace`
2. GitHub で次の設定をする
   - Actions の secrets に `CLOUDFLARE_API_TOKEN` と `CLOUDFLARE_ACCOUNT_ID` を登録する
   - auto-merge を許可し、main のルールセットで `test` を必須にする
3. Cloudflare Access で保護してから、`cloudflare.config.ts` の `domains` を指定する。指定するまで外部には公開されない
