/** API の応答にそのまま使うため、値を変えると破壊的変更になる。 */
export const TASK_ERROR = {
  INVALID_ID: "INVALID_TASK_ID",
  INVALID_NAME: "INVALID_TASK_NAME",
  INVALID_STATUS: "INVALID_TASK_STATUS",
  NOT_FOUND: "TASK_NOT_FOUND",
} as const;

export type TaskError = (typeof TASK_ERROR)[keyof typeof TASK_ERROR];
