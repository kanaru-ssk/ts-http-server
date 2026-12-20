-- SQLite では NOT NULL の列を後から追加できないため、テーブルを作り直す。
CREATE TABLE tasks_new (
  id         TEXT    NOT NULL PRIMARY KEY,
  user_id    TEXT    NOT NULL REFERENCES users (id),
  name       TEXT    NOT NULL,
  status     TEXT    NOT NULL CHECK (status IN ('todo', 'done')),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
) STRICT;

-- 持ち主の分からない task が残っていれば、ここで NOT NULL 制約により失敗させ、データの消失を防ぐ。
INSERT INTO tasks_new (id, user_id, name, status, created_at, updated_at)
SELECT id, NULL, name, status, created_at, updated_at FROM tasks;

DROP TABLE tasks;

ALTER TABLE tasks_new RENAME TO tasks;

CREATE INDEX idx_tasks_user_id_created_at ON tasks (user_id, created_at);
