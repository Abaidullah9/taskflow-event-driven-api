import sectionService from '../services/sectionService.js';
import type { Request, Response } from 'express';


interface AuthRequest extends Request {
  user?: any;
}

const handleError = (res: Response, err: unknown) =>
  res.status(400).json({ message: err instanceof Error ? err.message : "An unknown error occurred" });

const createSection = async (req: AuthRequest, res: Response) => {
  try {
    res.status(201).json(await sectionService.createSection(req.body, req.user._id));
  } catch (err) {
    handleError(res, err);
  }
};

const getSectionsByProject = async (req: AuthRequest, res: Response) => {
  try {
    res.status(200).json(await sectionService.getSectionsByProject(req.params.projectId as string, req.user._id));
  } catch (err) {
    handleError(res, err);
  }
};

const updateSection = async (req: AuthRequest, res: Response) => {
  try {
    res.status(200).json(await sectionService.updateSection(req.params.id as string, req.body, req.user._id));
  } catch (err) {
    handleError(res, err);
  }
};

const deleteSection = async (req: AuthRequest, res: Response) => {
  try {
    res.status(200).json(await sectionService.deleteSection(req.params.id as string, req.user._id));
  } catch (err) {
    handleError(res, err);
  }
};

const sectionController = {
  createSection,
  getSectionsByProject,
  updateSection,
  deleteSection
};

export default sectionController;
