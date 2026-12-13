import type { Request, Response, NextFunction } from 'express';
import { ErrorCode } from '../utils/helper/constants/enum.js';
import { Messages } from '../utils/helper/constants/message.js';

interface AuthorizeResourceOptions {
  ownerPath?: 'userId' | 'projectId.userId';
  notFoundMessage?: string;
  populate?: any;
  loader?: (id: string) => Promise<any>;
}

export const authorizeResource = (model: any, options: AuthorizeResourceOptions = {}) => {
  const { ownerPath = 'userId', notFoundMessage = Messages.MSG_INVALID_REQUEST } = options;

  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const resourceId = req.params.id as string;
      if (!resourceId) return next();

      let query = model.findById(resourceId);
      if (ownerPath === 'projectId.userId') query = query.populate('projectId');
      if (options.populate) query = query.populate(options.populate);

      const resource = options.loader ? await options.loader(resourceId) : await query;

      if (!resource) {
        return res.status(ErrorCode.NOT_FOUND).json({ success: false, message: notFoundMessage });
      }

      const ownerRef =
        ownerPath === 'projectId.userId' ? resource.projectId?.userId : resource.userId;
      const ownerId = ownerRef?._id ? String(ownerRef._id) : ownerRef ? String(ownerRef) : null;
      if (!ownerId || ownerId !== String(res.locals.user.id)) {
        return res
          .status(ErrorCode.FORBIDDEN)
          .json({ success: false, message: Messages.MSG_UNAUTHORIZED });
      }

      res.locals.resource = resource;
      next();
    } catch (error) {
      console.error(error);
      res
        .status(ErrorCode.INTERNAL_SERVER_ERROR)
        .json({ success: false, message: Messages.MSG_INTERNAL_SERVER_ERROR });
    }
  };
};

export const authorizeParent = (
  model: any,
  from: 'body' | 'params' = 'body',
  key: string = 'projectId',
  notFoundMessage: string = Messages.MSG_INVALID_REQUEST,
) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const rawId = from === 'params' ? req.params[key] : req.body?.[key];
      const parentId = Array.isArray(rawId) ? rawId[0] : rawId;

      if (!parentId) {
        return res.status(ErrorCode.BAD_REQUEST).json({
          success: false,
          message: Messages.MSG_MISSING_REQUIRED_FIELDS,
        });
      }

      const parent = await model.findById(parentId);
      if (!parent) {
        return res.status(ErrorCode.NOT_FOUND).json({ success: false, message: notFoundMessage });
      }

      const ownerId = parent.userId?._id
        ? String(parent.userId._id)
        : parent.userId
          ? String(parent.userId)
          : null;
      if (!ownerId || ownerId !== String(res.locals.user.id)) {
        return res
          .status(ErrorCode.FORBIDDEN)
          .json({ success: false, message: Messages.MSG_UNAUTHORIZED });
      }
      next();
    } catch (error) {
      console.error(error);
      res
        .status(ErrorCode.INTERNAL_SERVER_ERROR)
        .json({ success: false, message: Messages.MSG_INTERNAL_SERVER_ERROR });
    }
  };
};
