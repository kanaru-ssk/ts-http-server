INSERT INTO users (id, email, name, created_at, updated_at)
VALUES (
  '00000000-0000-4000-8000-000000000001',
  'dev@example.com',
  'dev',
  CAST(unixepoch('subsec') * 1000 AS INTEGER),
  CAST(unixepoch('subsec') * 1000 AS INTEGER)
)
ON CONFLICT DO NOTHING;
