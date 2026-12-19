import { taskSchema, type TaskId } from "./task.ts";

export const selectTask = async (id: TaskId) => {
  return taskSchema.parse({
    id,
    name: "sample task",
    status: "todo",
    createdAt: Date.now(),
    updatedAt: Date.now(),
  });
};
