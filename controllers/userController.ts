import userService from "../services/userService.js";
import type { Request, Response } from "express";

interface AuthRequest extends Request {
  user?: any;
}

const handleError = (res: Response, err: unknown) =>
  res.status(400).json({ message: err instanceof Error ? err.message : "An unknown error occurred" });

const registerUser = async (req: Request, res: Response) => {
  try {
    res.json(await userService.registerUser(req.body));
  } catch (err) {
    handleError(res, err);
  }
};

const loginUser = async (req: Request, res: Response) => {
  try {
    res.status(200).json(await userService.loginUser(req.body));
  } catch (err) {
    handleError(res, err);
  }
};

const getUserProfile = async (req: AuthRequest, res: Response) => {
  try {
    res.status(200).json(await userService.getUserProfile(req.user._id));
  } catch (err) {
    handleError(res, err);
  }
};

const userController = {
  registerUser,
  loginUser,
  getUserProfile
};

export default userController;
