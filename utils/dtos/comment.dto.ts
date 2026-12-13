export interface ICreateCommentDto {
  comment: string;
  taskId: string;
}

export interface IIdentifiableCommentDto {
  _id: unknown;
  taskId?: unknown;
  userId?: unknown;
}
