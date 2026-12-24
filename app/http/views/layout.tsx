import { raw } from "hono/html";
import type { Child } from "hono/jsx";
import globalHref from "./global.css?url";

type Props = { title: string; children: Child };

export function Layout({ title, children }: Props) {
  return (
    <>
      {raw("<!DOCTYPE html>")}
      <html lang="ja">
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>{title}</title>
          <link rel="stylesheet" href={globalHref} />
        </head>
        <body>
          <main>{children}</main>
        </body>
      </html>
    </>
  );
}
