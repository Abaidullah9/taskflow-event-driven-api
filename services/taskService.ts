import Task from '../models/task.js';
import Project from '../models/project.js';

const authorize = (doc: any, userId: string, docName: string) => {
  if (!doc) throw new Error(`${docName} not found`);
  if (doc.userId.toString() !== userId.toString()) throw new Error('not authorized');
  return doc;
};

export default {
  createTask: async (taskData: any, userId: string) => {
    const project = await Project.findById(taskData.projectId);
    authorize(project, userId, 'project');

    return await new Task({
      title: taskData.title,
      description: taskData.description,
      priority: taskData.priority,
      dueDate: taskData.dueDate,
      dueTime: taskData.dueTime,
      projectId: taskData.projectId,
      sectionId: taskData.sectionId,
      labels: taskData.labels,
      userId
    }).save();
  },

  getTasks: async (userId: string) => {
    return await Task.find({ userId })
      .populate('projectId', 'name')
      .populate('sectionId')
      .populate('labels');
  },

  getTasksByProject: async (projectId: string, userId: string) => {
    return await Task.find({ projectId, userId })
      .populate('projectId', 'name')
      .populate('sectionId')
      .populate('labels');
  },

  getTaskById: async (taskId: string, userId: string) => {
    const task = await Task.findById(taskId)
      .populate('projectId', 'name')
      .populate('sectionId')
      .populate('labels');
    return authorize(task, userId, 'task');
  },

  updateTask: async (taskId: string, taskData: any, userId: string) => {
    const task = await Task.findById(taskId);
    authorize(task, userId, 'task');
    return await Task.findByIdAndUpdate(taskId, taskData, { new: true });
  },

  deleteTask: async (taskId: string, userId: string) => {
    const task = await Task.findById(taskId);
    authorize(task, userId, 'task');
    return await Task.deleteOne({ _id: taskId });
  }
};
