/**
 * task に関するエラーコード。
 * ドメインの知識として定義し、API のエラー応答の error にもそのまま使う。
 * API の契約の一部なので、値を変えると破壊的変更になる。
 */
export const TASK_ERROR = {
  INVALID_ID: "INVALID_TASK_ID",
  INVALID_NAME: "INVALID_TASK_NAME",
  INVALID_STATUS: "INVALID_TASK_STATUS",
  INVALID_LIST_LIMIT: "INVALID_TASK_LIST_LIMIT",
  INVALID_LIST_CURSOR: "INVALID_TASK_LIST_CURSOR",
  NOT_FOUND: "TASK_NOT_FOUND",
} as const;

export type TaskError = (typeof TASK_ERROR)[keyof typeof TASK_ERROR];
