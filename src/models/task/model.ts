import { z } from "zod";
import { err, ok } from "@/lib/result";
import { TASK_ERROR } from "./error";

export const taskIdSchema = z.uuid().brand("taskId");
export type TaskId = z.infer<typeof taskIdSchema>;

export const taskTitleSchema = z
	.string()
	.nonempty()
	.max(255)
	.brand("taskTitle");
export type TaskTitle = z.infer<typeof taskTitleSchema>;

export const TASK_STATUS = {
	TODO: "TODO",
	IN_PROGRESS: "IN_PROGRESS",
	DONE: "DONE",
} as const;
export const taskStatusSchema = z
	.enum(Object.values(TASK_STATUS))
	.brand("taskStatus");
export type TaskStatus = z.infer<typeof taskStatusSchema>;

export const taskSchema = z
	.object({
		id: taskIdSchema,
		title: taskTitleSchema,
		status: taskStatusSchema,
		createdAt: z.date(),
		updatedAt: z.date(),
	})
	.brand("task");

export type Task = z.infer<typeof taskSchema>;

export function parseID(id: string) {
	const parsed = taskIdSchema.safeParse(id);
	if (!parsed.success) {
		return err(TASK_ERROR.INVALID_ID);
	}

	return ok(parsed.data);
}

export function parseTitle(title: string) {
	const parsed = taskTitleSchema.safeParse(title);
	if (!parsed.success) {
		return err(TASK_ERROR.INVALID_TITLE);
	}

	return ok(parsed.data);
}

export function parseStatus(status: string) {
	const parsed = taskStatusSchema.safeParse(status);
	if (!parsed.success) {
		return err(TASK_ERROR.INVALID_STATUS);
	}

	return ok(parsed.data);
}
