import type { Request, Response } from 'express';
import labelService from '../services/label.service.js';
import type { ICreateLabelDto } from '../utils/dtos/label.dto.js';
import { ErrorCode } from '../utils/helper/constants/enum.js';
import { Messages } from '../utils/helper/constants/message.js';

const createLabel = async (req: Request, res: Response) => {
  const labelData: ICreateLabelDto = req.body;
  const createdLabel = await labelService.createLabel(labelData, String(res.locals.user.id));
  res
    .status(ErrorCode.CREATED)
    .json({ success: true, data: createdLabel, message: Messages.MSG_LABEL_CREATED });
};

const getAllLabels = async (req: Request, res: Response) => {
  const labels = await labelService.findAllLabels(String(res.locals.user.id));
  res
    .status(ErrorCode.SUCCESS)
    .json({ success: true, data: labels, message: Messages.MSG_LABEL_FETCHED });
};

const getLabelById = async (req: Request, res: Response) => {
  res
    .status(ErrorCode.SUCCESS)
    .json({ success: true, data: res.locals.resource, message: Messages.MSG_LABEL_FETCHED });
};

const updateLabel = async (req: Request, res: Response) => {
  const labelData: Partial<ICreateLabelDto> = req.body;
  const updatedLabel = await labelService.updateLabel(res.locals.resource, labelData);
  res
    .status(ErrorCode.SUCCESS)
    .json({ success: true, data: updatedLabel, message: Messages.MSG_LABEL_UPDATED });
};

const deleteLabel = async (req: Request, res: Response) => {
  await labelService.deleteLabel(res.locals.resource);
  res.status(ErrorCode.SUCCESS).json({ success: true, message: Messages.MSG_LABEL_DELETED });
};

export default {
  createLabel,
  getAllLabels,
  getLabelById,
  updateLabel,
  deleteLabel,
};
