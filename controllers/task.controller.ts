import type { Request, Response } from 'express';
import taskService from '../services/task.service.js';
import type { ICreateTaskDto } from '../utils/dtos/task.dto.js';
import { ErrorCode } from '../utils/helper/constants/enum.js';
import { Messages } from '../utils/helper/constants/message.js';

const createTask = async (req: Request, res: Response) => {
  const taskData: ICreateTaskDto = req.body;
  const createdTask = await taskService.createTask(taskData, String(res.locals.user.id));
  res
    .status(ErrorCode.CREATED)
    .json({ success: true, data: createdTask, message: Messages.MSG_TASK_CREATED });
};

const getAllTasks = async (req: Request, res: Response) => {
  const filters: { projectId?: string } = {};
  if (req.query.projectId) filters.projectId = req.query.projectId as string;
  const tasks = await taskService.findAllTasksByProjectId(String(res.locals.user.id), filters);
  res
    .status(ErrorCode.SUCCESS)
    .json({ success: true, data: tasks, message: Messages.MSG_TASK_FETCHED });
};

const getTaskById = async (req: Request, res: Response) => {
  res
    .status(ErrorCode.SUCCESS)
    .json({ success: true, data: res.locals.resource, message: Messages.MSG_TASK_FETCHED });
};

const updateTask = async (req: Request, res: Response) => {
  const taskData: Partial<ICreateTaskDto> = req.body;
  const updatedTask = await taskService.updateTask(res.locals.resource, taskData);
  res
    .status(ErrorCode.SUCCESS)
    .json({ success: true, data: updatedTask, message: Messages.MSG_TASK_UPDATED });
};

const deleteTask = async (req: Request, res: Response) => {
  await taskService.deleteTask(res.locals.resource);
  res.status(ErrorCode.SUCCESS).json({ success: true, message: Messages.MSG_TASK_DELETED });
};

export default {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
