import type { Result } from "@/lib/result";
import type { Task } from "./entity";
import type { TaskError } from "./error";

export interface TaskRepository {
	get: (id: string) => Promise<Result<Task, TaskError>>;
	listAll: () => Promise<Result<Task[], TaskError>>;

	create: (task: Task) => Promise<Result<Task, TaskError>>;
	update: (task: Task) => Promise<Result<Task, TaskError>>;
	delete: (id: string) => Promise<Result<null, TaskError>>;
}
