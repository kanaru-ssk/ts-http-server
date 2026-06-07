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
curl -X POST localhost:8787/core/v1/task/create -H "Content-Type: application/json" -d '{ "title": "title_01" }'
curl -X POST localhost:8787/core/v1/task/update -H "Content-Type: application/json" -d '{ "id": "id_01", "title": "title_updated", "status": "DONE" }'
curl -X POST localhost:8787/core/v1/task/delete -H "Content-Type: application/json" -d '{ "id": "id_01" }'
```
