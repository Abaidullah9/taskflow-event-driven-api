import Section from '../models/section.js';
import Project, { type IProject } from '../models/project.js';

const authorizeProject = async (projectId: string, userId: string) => {
  const project = await Project.findById(projectId);
  if (!project) throw new Error('project not found');
  if (project.userId.toString() !== userId.toString()) throw new Error('not authorized');
  return project;
};

export default {
  createSection: async (sectionData: any, userId: string) => {
    await authorizeProject(sectionData.projectId, userId);
    return await new Section({
      sectionName: sectionData.sectionName,
      projectId: sectionData.projectId
    }).save();
  },

  getSectionsByProject: async (projectId: string, userId: string) => {
    await authorizeProject(projectId, userId);
    return await Section.find({ projectId }).populate('projectId', 'name');
  },

  updateSection: async (sectionId: string, sectionData: any, userId: string) => {
    const section = await Section.findById(sectionId).populate('projectId');
    if (!section) throw new Error('section not found');
    if ((section.projectId as unknown as IProject).userId.toString() !== userId.toString()) throw new Error('not authorized');
    return await Section.findByIdAndUpdate(sectionId, sectionData, { new: true });
  },

  deleteSection: async (sectionId: string, userId: string) => {
    const section = await Section.findById(sectionId).populate('projectId');
    if (!section) throw new Error('section not found');
    if ((section.projectId as unknown as IProject).userId.toString() !== userId.toString()) throw new Error('not authorized');
    await section.deleteOne();
    return { id: sectionId };
  }
};
