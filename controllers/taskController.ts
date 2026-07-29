import taskService from '../services/taskService.js';
import type { Request, Response } from 'express';

interface AuthRequest extends Request {
  user?: any;
}

const handleError = (res: Response, err: unknown) =>
  res.status(400).json({ message: err instanceof Error ? err.message : "An unknown error occurred" });

const createTask = async (req: AuthRequest, res: Response) => {
  try {
    res.status(201).json(await taskService.createTask(req.body, req.user._id));
  } catch (err) {
    handleError(res, err);
  }
};

const getTasks = async (req: AuthRequest, res: Response) => {
  try {
    if (typeof req.query.projectId === 'string') {
      res.status(200).json(await taskService.getTasksByProject(req.query.projectId, req.user._id));
    } else {
      res.status(200).json(await taskService.getTasks(req.user._id));
    }
  } catch (err) {
    handleError(res, err);
  }
};

const getTaskById = async (req: AuthRequest, res: Response) => {
  try {
    res.status(200).json(await taskService.getTaskById(req.params.id as string, req.user._id));
  } catch (err) {
    handleError(res, err);
  }
};

const updateTask = async (req: AuthRequest, res: Response) => {
  try {
    res.status(200).json(await taskService.updateTask(req.params.id as string, req.body, req.user._id));
  } catch (err) {
    handleError(res, err);
  }
};

const deleteTask = async (req: AuthRequest, res: Response) => {
  try {
    res.status(200).json(await taskService.deleteTask(req.params.id as string, req.user._id));
  } catch (err) {
    handleError(res, err);
  }
};

const taskController = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask
};

export default taskController;
