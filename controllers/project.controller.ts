import type { Request, Response } from 'express';
import projectService from '../services/project.service.js';
import type { ICreateProjectDto } from '../utils/dtos/project.dto.js';
import { ErrorCode } from '../utils/helper/constants/enum.js';
import { Messages } from '../utils/helper/constants/message.js';

const createProject = async (req: Request, res: Response) => {
  const projectData: ICreateProjectDto = req.body;
  const createdProject = await projectService.createProject(
    projectData,
    String(res.locals.user.id),
  );
  res
    .status(ErrorCode.CREATED)
    .json({ success: true, data: createdProject, message: Messages.MSG_PROJECT_CREATED });
};

const getAllProjects = async (req: Request, res: Response) => {
  const projects = await projectService.findAllProjects(String(res.locals.user.id));
  res
    .status(ErrorCode.SUCCESS)
    .json({ success: true, data: projects, message: Messages.MSG_PROJECT_FETCHED });
};

const getProjectById = async (req: Request, res: Response) => {
  res
    .status(ErrorCode.SUCCESS)
    .json({ success: true, data: res.locals.resource, message: Messages.MSG_PROJECT_FETCHED });
};

const updateProject = async (req: Request, res: Response) => {
  const projectData: Partial<ICreateProjectDto> = req.body;
  const updatedProject = await projectService.updateProject(res.locals.resource, projectData);
  res
    .status(ErrorCode.SUCCESS)
    .json({ success: true, data: updatedProject, message: Messages.MSG_PROJECT_UPDATED });
};

const deleteProject = async (req: Request, res: Response) => {
  await projectService.deleteProject(res.locals.resource);
  res.status(ErrorCode.SUCCESS).json({ success: true, message: Messages.MSG_PROJECT_DELETED });
};

export default {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
};
