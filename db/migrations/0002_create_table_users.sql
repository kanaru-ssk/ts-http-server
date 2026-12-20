CREATE TABLE users (
  id         TEXT    NOT NULL PRIMARY KEY,
  email      TEXT    NOT NULL UNIQUE CHECK (email = lower(email)),
  name       TEXT    NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
) STRICT;
