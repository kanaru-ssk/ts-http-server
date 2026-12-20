-- users.id に Cloudflare Access の user_uuid を使うため、email 列を削除する。
-- email には UNIQUE 制約があり DROP COLUMN できないため、テーブルを作り直す。
-- 既存ユーザーの id は引き継ぐため、Access の user_uuid と異なる id のユーザーは
-- このマイグレーションの後、id を user_uuid に書き換えるまでログインできない。

-- users を作り直す間、tasks.user_id の外部キー制約の検査をトランザクションの終わりまで遅らせる。
PRAGMA defer_foreign_keys = ON;

CREATE TABLE users_new (
  id         TEXT    NOT NULL PRIMARY KEY,
  name       TEXT    NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
) STRICT;

INSERT INTO users_new (id, name, created_at, updated_at)
SELECT id, name, created_at, updated_at FROM users;

DROP TABLE users;

ALTER TABLE users_new RENAME TO users;

PRAGMA defer_foreign_keys = OFF;
