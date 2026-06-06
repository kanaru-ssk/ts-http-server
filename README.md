# ts-http-server

TypeScript で HTTP サーバーを実装するサンプルリポジトリ。

## 起動方法

```sh
npm i

npm run dev
```

## 動作確認コマンド

```sh
curl -X POST localhost:8787/core/v1/task/get -d '{ "id": "id_01" }'
curl -X POST localhost:8787/core/v1/task/listAll
curl -X POST localhost:8787/core/v1/task/create -d '{ "title": "title_01" }'
curl -X POST localhost:8787/core/v1/task/update -d '{ "id": "id_01", "title": "title_updated", "status": "DONE" }'
curl -X POST localhost:8787/core/v1/task/delete -d '{ "id": "id_01" }'
```

## ドキュメント

- [API 設計](docs/api-design.md)
- [アーキテクチャ](docs/architecture.md)
- [開発フロー](docs/dev-flow.md)


```txt
npm install
npm run dev
```

```txt
npm run deploy
```

[For generating/synchronizing types based on your Worker configuration run](https://developers.cloudflare.com/workers/wrangler/commands/#types):

```txt
npm run cf-typegen
```

Pass the `CloudflareBindings` as generics when instantiating `Hono`:

```ts
// src/index.ts
const app = new Hono<{ Bindings: CloudflareBindings }>()
```
