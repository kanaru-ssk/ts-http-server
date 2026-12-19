import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vite-plus";

export default defineConfig({
  plugins: [
    // テストは Workers 上で実行する。SQL は Node.js 側で読み込み、バインディングとして渡す。
    cloudflareTest(async () => ({
      config: true,
      miniflare: {
        d1Databases: ["SCHEMA_DB", "MIGRATIONS_DB"],
        bindings: {
          TEST_SCHEMA: await readD1Migrations("db"), // db/schema.sql
          TEST_MIGRATIONS: await readD1Migrations("db/migrations"),
        },
      },
    })),
  ],
});
