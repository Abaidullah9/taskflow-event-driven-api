import jwt from 'jsonwebtoken';
import type { Request, Response, NextFunction } from 'express';
import { ErrorCode } from '../utils/helper/constants/enum.js';
import { Messages } from '../utils/helper/constants/message.js';

export const protect = async (req: Request, res: Response, next: NextFunction) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretjwtkey') as {
        id: string;
      };
      res.locals.user = decoded;
      next();
    } catch (error) {
      console.error(error);
      res.status(ErrorCode.UNAUTHORIZED).json({ message: Messages.MSG_UNAUTHORIZED });
    }
  } else {
    res.status(ErrorCode.UNAUTHORIZED).json({ message: Messages.MSG_UNAUTHORIZED });
  }
};
