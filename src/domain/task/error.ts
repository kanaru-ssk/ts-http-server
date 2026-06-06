export const TASK_ERROR = {
	INVALID_ID: "INVALID_ID",
	INVALID_TITLE: "INVALID_TITLE",
	INVALID_STATUS: "INVALID_STATUS",
	NOT_FOUND: "TASK_NOT_FOUND",
} as const;

export type TaskError = (typeof TASK_ERROR)[keyof typeof TASK_ERROR];
