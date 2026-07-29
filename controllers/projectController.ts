import projectService from '../services/projectService.js';
import type { Request, Response } from 'express';

interface AuthRequest extends Request {
  user?: any;
}

const handleError = (res: Response, err: unknown) =>
  res.status(400).json({ message: err instanceof Error ? err.message : "An unknown error occurred" });

const createProject = async (req: AuthRequest, res: Response) => {
  try {
    res.status(201).json(await projectService.createProject(req.body, req.user._id));
  } catch (err) {
    handleError(res, err);
  }
};

const getProjects = async (req: AuthRequest, res: Response) => {
  try {
    res.status(200).json(await projectService.getProjects(req.user._id));
  } catch (err) {
    handleError(res, err);
  }
};

const getProjectById = async (req: AuthRequest, res: Response) => {
  try {
    res.status(200).json(await projectService.getProjectById(req.params.id as string, req.user._id));
  } catch (err) {
    handleError(res, err);
  }
};

const updateProject = async (req: AuthRequest, res: Response) => {
  try {
    res.status(200).json(await projectService.updateProject(req.params.id as string, req.body, req.user._id));
  } catch (err) {
    handleError(res, err);
  }
};

const deleteProject = async (req: AuthRequest, res: Response) => {
  try {
    res.status(200).json(await projectService.deleteProject(req.params.id as string, req.user._id));
  } catch (err) {
    handleError(res, err);
  }
};

const projectController = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject
};

export default projectController;
