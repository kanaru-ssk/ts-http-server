import type { Clock } from "@/lib/clock";
import type { IDGenerator } from "@/lib/id";
import { ok, type Result } from "@/lib/result";
import { parseTitle, STATUS, type Task } from "./entity";
import type { TaskError } from "./error";

export interface TaskFactory {
	newTask: (title: string) => Result<Task, TaskError>;
}

export function newTaskFactory(
	clock: Clock,
	idGenerator: IDGenerator,
): TaskFactory {
	function newTask(title: string): Result<Task, TaskError> {
		const parsedTitle = parseTitle(title);
		if (!parsedTitle.ok) {
			return parsedTitle;
		}

		const now = clock.now();

		return ok({
			id: idGenerator.newID(),
			title: parsedTitle.value,
			status: STATUS.TODO,
			createdAt: now,
			updatedAt: now,
		});
	}

	return { newTask };
}
