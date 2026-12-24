import { Layout } from "../layout.tsx";

type Props = { status: number; error: string };

export function ErrorPage({ status, error }: Props) {
  return (
    <Layout title={`${status} ${error}`}>
      <h1>{status}</h1>
      <p>{error}</p>
      <a href="/">トップページへ戻る</a>
    </Layout>
  );
}
