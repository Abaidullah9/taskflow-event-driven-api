import type { Request, Response } from 'express';
import userService from '../services/user.service.js';
import type { IRegisterUserDto, ILoginUserDto } from '../utils/dtos/user.dto.js';
import { ErrorCode } from '../utils/helper/constants/enum.js';
import { Messages } from '../utils/helper/constants/message.js';

const registerUser = async (req: Request, res: Response) => {
  const userData: IRegisterUserDto = req.body;
  const createdUser = await userService.registerUser(userData);
  res
    .status(ErrorCode.CREATED)
    .json({ success: true, data: createdUser, message: Messages.MSG_USER_REGISTER_SUCCESS });
};

const loginUser = async (req: Request, res: Response) => {
  const userData: ILoginUserDto = req.body;
  const loggedInUser = await userService.loginUser(userData);
  res
    .status(ErrorCode.SUCCESS)
    .json({ success: true, data: loggedInUser, message: Messages.MSG_LOGIN_SUCCESS });
};

const getUserProfile = async (req: Request, res: Response) => {
  const userProfile = await userService.getUserProfile(String(res.locals.user.id));
  res
    .status(ErrorCode.SUCCESS)
    .json({ success: true, data: userProfile, message: Messages.MSG_USER_FETCHED });
};

export default {
  registerUser,
  loginUser,
  getUserProfile,
};
