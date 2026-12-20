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

1. Cloudflare Access のポリシーで、メールアドレスが許可されている
2. `users` テーブルに、同じメールアドレスが小文字で登録されている
