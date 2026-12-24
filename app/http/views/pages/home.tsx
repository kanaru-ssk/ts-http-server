import { TASK_STATUS, type Task } from "../../../models/task/task.ts";
import { Layout } from "../layout.tsx";

type Props = { tasks: Task[] };

export function HomePage({ tasks }: Props) {
  return (
    <Layout title="タスク">
      <h1>タスク</h1>
      <form method="post" action="/tasks">
        <label>
          タスク名 <input name="name" required maxlength={255} />
        </label>{" "}
        <button type="submit">追加</button>
      </form>
      {tasks.length === 0 ? (
        <p>タスクはまだありません。</p>
      ) : (
        <ul>
          {tasks.map((task) => (
            <li>{task.status === TASK_STATUS.DONE ? <s>{task.name}</s> : task.name}</li>
          ))}
        </ul>
      )}
    </Layout>
  );
}
