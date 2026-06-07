import type { Clock } from "@/lib/clock";
import type { IDGenerator } from "@/lib/id";
import { ok, type Result } from "@/lib/result";
import type { TaskError } from "./error";
import { parseTitle, STATUS, type Task } from "./model";

export function newTask(
	clock: Clock,
	idGenerator: IDGenerator,
	title: string,
): Result<Task, TaskError> {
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
