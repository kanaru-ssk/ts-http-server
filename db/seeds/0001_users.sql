-- id は cloudflare.config.ts の access.dev の user_uuid と一致させる。
INSERT INTO users (id, name, created_at, updated_at)
VALUES (
  '00000000-0000-4000-8000-000000000001',
  'dev',
  CAST(unixepoch('subsec') * 1000 AS INTEGER),
  CAST(unixepoch('subsec') * 1000 AS INTEGER)
)
ON CONFLICT DO NOTHING;
