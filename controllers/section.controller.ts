import type { Request, Response } from 'express';
import sectionService from '../services/section.service.js';
import type { ICreateSectionDto } from '../utils/dtos/section.dto.js';
import { ErrorCode } from '../utils/helper/constants/enum.js';
import { Messages } from '../utils/helper/constants/message.js';

const createSection = async (req: Request, res: Response) => {
  const sectionData: ICreateSectionDto = req.body;
  const createdSection = await sectionService.createSection(
    sectionData,
    String(res.locals.user.id),
  );
  res
    .status(ErrorCode.CREATED)
    .json({ success: true, data: createdSection, message: Messages.MSG_SECTION_CREATED });
};

const getAllSections = async (req: Request, res: Response) => {
  const sections = await sectionService.findAllSections(req.params.projectId as string);
  res
    .status(ErrorCode.SUCCESS)
    .json({ success: true, data: sections, message: Messages.MSG_SECTION_FETCHED });
};

const getSectionById = async (req: Request, res: Response) => {
  res
    .status(ErrorCode.SUCCESS)
    .json({ success: true, data: res.locals.resource, message: Messages.MSG_SECTION_FETCHED });
};

const updateSection = async (req: Request, res: Response) => {
  const sectionData: Partial<ICreateSectionDto> = req.body;
  const updatedSection = await sectionService.updateSection(res.locals.resource, sectionData);
  res
    .status(ErrorCode.SUCCESS)
    .json({ success: true, data: updatedSection, message: Messages.MSG_SECTION_UPDATED });
};

const deleteSection = async (req: Request, res: Response) => {
  await sectionService.deleteSection(res.locals.resource);
  res.status(ErrorCode.SUCCESS).json({ success: true, message: Messages.MSG_SECTION_DELETED });
};

export default {
  createSection,
  getAllSections,
  getSectionById,
  updateSection,
  deleteSection,
};
