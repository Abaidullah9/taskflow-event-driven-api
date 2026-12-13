import Task from '../models/task.js';
import client from '../config/redis.js';
import { producer } from '../config/kafka.js';
import type {
  ICreateTaskDto,
  ITaskFiltersDto,
  IIdentifiableTaskDto,
} from '../utils/dtos/task.dto.js';

const createTask = async (taskData: ICreateTaskDto, userId: string) => {
  const task = await new Task({
    title: taskData.title,
    description: taskData.description,
    priority: taskData.priority,
    dueDate: taskData.dueDate,
    dueTime: taskData.dueTime,
    projectId: taskData.projectId,
    sectionId: taskData.sectionId,
    labels: taskData.labels,
    userId,
  }).save();
  await client.del(`user:${userId}:tasks`);
  if (taskData.projectId) await client.del(`project:${taskData.projectId}:tasks`);

  producer
    .send({
      topic: 'tasks-event',
      messages: [
        {
          key: userId,
          value: JSON.stringify({
            type: 'task-created',
            taskId: task.id,
            userId,
            projectId: task.projectId?.toString(),
            timestamp: new Date().toISOString(),
          }),
        },
      ],
    })
    .catch((err: unknown) => {
      console.error('Kafka task creation event failed to send:', err);
    });

  return task;
};

const findAllTasksByProjectId = async (userId: string, filters: ITaskFiltersDto = {}) => {
  const cacheKey = filters.projectId
    ? `project:${filters.projectId}:tasks`
    : `user:${userId}:tasks`;
  const cached = await client.get(cacheKey);
  if (cached) return JSON.parse(cached);
  const query: Record<string, unknown> = { userId };
  if (filters.projectId) query.projectId = filters.projectId;
  const tasks = await Task.find(query)
    .populate('projectId', 'name')
    .populate('sectionId')
    .populate('labels');
  await client.set(cacheKey, JSON.stringify(tasks), { EX: 3600 });
  return tasks;
};

const findTaskById = async (taskId: string) => {
  const cacheKey = `task:${taskId}`;
  const cached = await client.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }
  const task = await Task.findById(taskId)
    .populate('projectId', 'name')
    .populate('sectionId')
    .populate('labels');
  if (!task) return null;
  await client.set(cacheKey, JSON.stringify(task), { EX: 3600 });
  return task;
};

const updateTask = async (task: IIdentifiableTaskDto, taskData: Partial<ICreateTaskDto>) => {
  const taskId = task._id as string;
  const updatedTask = await Task.findByIdAndUpdate(taskId, taskData, { new: true });
  if (!updatedTask) throw new Error('Task not found');
  await Task.deleteOne({ taskId });

  const userId = task.userId as string;
  if (userId) await client.del(`user:${userId}:tasks`);
  const projectId = task.projectId as string;
  if (projectId) await client.del(`project:${projectId}:tasks`);
  await client.del(`task:${taskId}`);

  producer
    .send({
      topic: 'tasks-event',
      messages: [
        {
          key: userId,
          value: JSON.stringify({
            type: 'task-updated',
            taskId,
            userId,
            timestamp: new Date().toISOString(),
          }),
        },
      ],
    })
    .catch((err: unknown) => {
      console.error('Kafka task update event failed to send:', err);
    });

  return updatedTask;
};

const deleteTask = async (task: IIdentifiableTaskDto) => {
  const taskId = task._id;
  const userId = task.userId as string;

  await Task.deleteOne({ taskId });
  if (userId) await client.del(`user:${userId}:tasks`);
  const pId = (task as { projectId?: unknown }).projectId;
  if (pId) await client.del(`project:${pId}:tasks`);
  await client.del(`task:${taskId}`);
  producer
    .send({
      topic: 'tasks-event',
      messages: [
        {
          key: userId,
          value: JSON.stringify({
            type: 'task-deleted',
            taskId,
            userId,
            timestamp: new Date().toISOString(),
          }),
        },
      ],
    })
    .catch((err: unknown) => {
      console.error('Kafka task deletion event failed to send:', err);
    });

  return { id: taskId };
};

export default {
  createTask,
  findAllTasksByProjectId,
  findTaskById,
  updateTask,
  deleteTask,
};
