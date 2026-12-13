import type { Request, Response } from 'express';
import commentService from '../services/comment.service.js';
import type { ICreateCommentDto } from '../utils/dtos/comment.dto.js';
import { ErrorCode } from '../utils/helper/constants/enum.js';
import { Messages } from '../utils/helper/constants/message.js';

const createComment = async (req: Request, res: Response) => {
  const commentData: ICreateCommentDto = req.body;
  const createdComment = await commentService.createComment(
    commentData,
    String(res.locals.user.id),
  );
  res
    .status(ErrorCode.CREATED)
    .json({ success: true, data: createdComment, message: Messages.MSG_COMMENT_CREATED });
};

const getAllComments = async (req: Request, res: Response) => {
  const comments = await commentService.findAllComments(req.params.taskId as string);
  res
    .status(ErrorCode.SUCCESS)
    .json({ success: true, data: comments, message: Messages.MSG_COMMENT_FETCHED });
};

const getCommentById = async (req: Request, res: Response) => {
  res
    .status(ErrorCode.SUCCESS)
    .json({ success: true, data: res.locals.resource, message: Messages.MSG_COMMENT_FETCHED });
};

const updateComment = async (req: Request, res: Response) => {
  const commentData: Partial<ICreateCommentDto> = req.body;
  const updatedComment = await commentService.updateComment(res.locals.resource, commentData);
  res
    .status(ErrorCode.SUCCESS)
    .json({ success: true, data: updatedComment, message: Messages.MSG_COMMENT_UPDATED });
};

const deleteComment = async (req: Request, res: Response) => {
  await commentService.deleteComment(res.locals.resource);
  res.status(ErrorCode.SUCCESS).json({ success: true, message: Messages.MSG_COMMENT_DELETED });
};

export default {
  createComment,
  getAllComments,
  getCommentById,
  updateComment,
  deleteComment,
};
