# ts-http-server

TypeScript で HTTP サーバーを実装するサンプルリポジトリ。

## 起動方法

```sh
npm i
npm run dev
```

## 動作確認コマンド

```sh
curl -X GET "localhost:8787/core/v1/task/get?id=id_01"
curl -X GET localhost:8787/core/v1/task/listAll
curl -X POST localhost:8787/core/v1/task/create -d '{ "title": "title_01" }'
curl -X POST localhost:8787/core/v1/task/update -d '{ "id": "id_01", "title": "title_updated", "status": "DONE" }'
curl -X POST localhost:8787/core/v1/task/delete -d '{ "id": "id_01" }'
```

## DBマイグレーション

```sh
npx wrangler d1 migrations create local-db create_tasks_table
npx wrangler d1 migrations list local-db --local
npx wrangler d1 migrations apply local-db --local
```