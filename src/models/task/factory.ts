import type { Clock } from "@/lib/clock";
import type { IDGenerator } from "@/lib/id";
import { err, ok } from "@/lib/result";
import { TASK_ERROR } from "./error";
import {
	TASK_STATUS,
	type Task,
	type TaskStatus,
	type TaskTitle,
	taskSchema,
} from "./model";

export function newTask(
	clock: Clock,
	idGenerator: IDGenerator,
	title: TaskTitle,
) {
	const id = idGenerator.newID();
	const now = clock.now();

	const parsed = taskSchema.safeParse({
		id,
		title,
		status: TASK_STATUS.TODO,
		createdAt: now,
		updatedAt: now,
	});

	if (!parsed.success) {
		return err(TASK_ERROR.INVALID_TASK);
	}

	return ok(parsed.data);
}

export function updateTitleAndStatus(
	clock: Clock,
	task: Task,
	title: TaskTitle,
	status: TaskStatus,
) {
	const now = clock.now();

	const parsed = taskSchema.safeParse({
		...task,
		title,
		status,
		updatedAt: now,
	});

	if (!parsed.success) {
		return err(TASK_ERROR.INVALID_TASK);
	}

	return ok(parsed.data);
}
