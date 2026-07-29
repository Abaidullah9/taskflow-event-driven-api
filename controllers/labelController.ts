import labelService from '../services/labelService.js';
import type { Request, Response, NextFunction } from 'express';
interface AuthRequest extends Request {
  user?: any;
}
const createLabel = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const body = req.body;
    const userdata = req.user;
    const label = await labelService.createLabel(body, userdata._id);
    res.status(201).json(label);
  } catch (err) {
    if (err instanceof Error) {
      res.status(400).json({ message: err.message });
    } else {
      res.status(400).json({ message: "An unknown error occurred" });
    }
  }
};

const getLabels = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userdata = req.user;
    const labels = await labelService.getLabels(userdata._id);
    res.status(200).json(labels);
  } catch (err) {
    if (err instanceof Error) {
      res.status(400).json({ message: err.message });
    } else {
      res.status(400).json({ message: "An unknown error occurred" });
    }
  }
};

const getLabelById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const params = req.params;
    const userdata = req.user;
    const label = await labelService.getLabelById(params.id as string, userdata._id);
    res.status(200).json(label);
  } catch (err) {
    if (err instanceof Error) {
      res.status(400).json({ message: err.message });
    } else {
      res.status(400).json({ message: "An unknown error occurred" });
    }
  }
};

const updateLabel = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const params = req.params;
    const body = req.body;
    const userdata = req.user;
    const label = await labelService.updateLabel(params.id as string, body, userdata._id);
    res.status(200).json(label);
  } catch (error) {
    next(error);
  }
};

const deleteLabel = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const params = req.params;
    const userdata = req.user;
    const result = await labelService.deleteLabel(params.id as string, userdata._id);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const labelController = {
  createLabel,
  getLabels,
  getLabelById,
  updateLabel,
  deleteLabel
};

export default labelController;
