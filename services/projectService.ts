import Project from '../models/project.js';

const authorize = (doc: any, userId: string, docName: string) => {
  if (!doc) throw new Error(`${docName} not found`);
  const docUserId = doc.userId._id ? doc.userId._id.toString() : doc.userId.toString();
  if (docUserId !== userId.toString()) throw new Error('not authorized');
  return doc;
};

export default {
  createProject: async (projectData: any, userId: string) => {
    return await new Project({ name: projectData.name, userId }).save();
  },

  getProjects: async (userId: string) => {
    return await Project.find({ userId }).populate('userId', 'name email');
  },

  getProjectById: async (projectId: string, userId: string) => {
    const project = await Project.findById(projectId).populate('userId', 'name email');
    return authorize(project, userId, 'project');
  },

  updateProject: async (projectId: string, projectData: any, userId: string) => {
    const project = await Project.findById(projectId);
    authorize(project, userId, 'project');
    return await Project.findByIdAndUpdate(projectId, projectData, { new: true });
  },

  deleteProject: async (projectId: string, userId: string) => {
    const project = await Project.findById(projectId);
    authorize(project, userId, 'project');
    await project!.deleteOne();
    return { id: projectId };
  }
};
