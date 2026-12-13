import type { Request, Response, NextFunction } from 'express';
import { ErrorCode } from '../utils/helper/constants/enum.js';
import { Messages } from '../utils/helper/constants/message.js';

export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  const statusCode = (err as any).statusCode || ErrorCode.BAD_REQUEST;
  const message = err.message || Messages.MSG_INTERNAL_SERVER_ERROR;

  res.status(statusCode).json({
    success: false,
    message: message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};
