import { applyD1Migrations, type D1Migration } from "cloudflare:test";
import { env } from "cloudflare:workers";
import { expect, test } from "vite-plus/test";

/** vitest.config.ts で追加しているバインディング */
type TestEnv = {
  SCHEMA_DB: D1Database;
  MIGRATIONS_DB: D1Database;
  TEST_SCHEMA: D1Migration[];
  TEST_MIGRATIONS: D1Migration[];
};

const testEnv = env as typeof env & TestEnv;

// 文字列リテラル | コメント | 引用符付き識別子 | 単語 | 記号
const SQL_TOKEN = /'(?:[^']|'')*'|--[^\n]*|\/\*[\s\S]*?\*\/|"\w+"|\w+|[^\s\w]/g;

/**
 * ALTER TABLE を実行すると sqlite_schema の定義文の空白や引用符が変わるため、
 * コメント・空白・識別子の引用符の違いを取り除く。
 */
const normalizeSql = (sql: string) =>
  (sql.match(SQL_TOKEN) ?? [])
    .filter((token) => !token.startsWith("--") && !token.startsWith("/*"))
    .map((token) => token.replace(/^"(\w+)"$/, "$1"))
    .join(" ");

/** SQL を DB に適用し、作成されたテーブルやインデックスなどの定義を返す。D1 や SQLite の内部テーブルは除く。 */
const applySql = async (db: D1Database, migrations: D1Migration[]) => {
  await applyD1Migrations(db, migrations);
  const { results } = await db
    .prepare(
      `SELECT type, name, tbl_name, sql FROM sqlite_schema
       WHERE sql IS NOT NULL AND name <> 'd1_migrations'
         AND name NOT GLOB 'sqlite_*' AND name NOT GLOB '_cf_*'
       ORDER BY type, name`,
    )
    .all<{ type: string; name: string; tbl_name: string; sql: string }>();
  return results.map((row) => ({ ...row, sql: normalizeSql(row.sql) }));
};

test("schema.sql とすべてのマイグレーションの適用結果が一致する", async () => {
  const expected = await applySql(testEnv.SCHEMA_DB, testEnv.TEST_SCHEMA);

  expect(expected).not.toEqual([]);
  expect(await applySql(testEnv.MIGRATIONS_DB, testEnv.TEST_MIGRATIONS)).toEqual(expected);
});
