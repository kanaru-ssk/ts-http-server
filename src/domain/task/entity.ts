import type { Clock } from "@/lib/clock";
import { err, ok, type Result } from "@/lib/result";
import { TASK_ERROR, type TaskError } from "./error";

export const STATUS = {
	TODO: "TODO",
	IN_PROGRESS: "IN_PROGRESS",
	DONE: "DONE",
} as const;

export type Status = (typeof STATUS)[keyof typeof STATUS];

export type Task = {
	id: string;
	title: string;
	status: Status;
	createdAt: Date;
	updatedAt: Date;
};

export function updateTitleAndStatus(
	clock: Clock,
	task: Task,
	title: string,
	status: string,
): Result<Task, TaskError> {
	const parsedTitle = parseTitle(title);
	if (!parsedTitle.ok) {
		return parsedTitle;
	}

	const parsedStatus = parseStatus(status);
	if (!parsedStatus.ok) {
		return parsedStatus;
	}

	const now = clock.now();

	return ok({
		...task,
		title: parsedTitle.value,
		status: parsedStatus.value,
		updatedAt: now,
	});
}

export function parseID(id: string) {
	const s = id.trim();
	if (s === "") {
		return err(TASK_ERROR.INVALID_ID);
	}

	if (s.length > 255) {
		return err(TASK_ERROR.INVALID_ID);
	}

	return ok(s);
}

export function parseTitle(title: string): Result<string, TaskError> {
	const s = title.trim();
	if (s === "") {
		return err(TASK_ERROR.INVALID_TITLE);
	}

	if (s.length > 255) {
		return err(TASK_ERROR.INVALID_TITLE);
	}

	return ok(s);
}

export function parseStatus(status: string): Result<Status, TaskError> {
	if (
		status !== STATUS.TODO &&
		status !== STATUS.IN_PROGRESS &&
		status !== STATUS.DONE
	) {
		return err(TASK_ERROR.INVALID_STATUS);
	}

	return ok(status);
}
