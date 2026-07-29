import commentService from '../services/commentService.js';
import type { Request, Response } from 'express';

interface AuthRequest extends Request {
  user?: any;
}

const handleError = (res: Response, err: unknown) =>
  res.status(400).json({ message: err instanceof Error ? err.message : "An unknown error occurred" });

const createComment = async (req: AuthRequest, res: Response) => {
  try {
    res.status(201).json(await commentService.createComment(req.body, req.user._id));
  } catch (err) {
    handleError(res, err);
  }
};

const getCommentsByTask = async (req: AuthRequest, res: Response) => {
  try {
    res.status(200).json(await commentService.getCommentsByTask(req.params.taskId as string, req.user._id));
  } catch (err) {
    handleError(res, err);
  }
};

const updateComment = async (req: AuthRequest, res: Response) => {
  try {
    res.status(200).json(await commentService.updateComment(req.params.id as string, req.body, req.user._id));
  } catch (err) {
    handleError(res, err);
  }
};

const deleteComment = async (req: AuthRequest, res: Response) => {
  try {
    res.status(200).json(await commentService.deleteComment(req.params.id as string, req.user._id));
  } catch (err) {
    handleError(res, err);
  }
};

const commentController = {
  createComment,
  getCommentsByTask,
  updateComment,
  deleteComment
};

export default commentController;
