import mongoose, { Schema } from 'mongoose';
import type { Document } from 'mongoose';
import { Messages } from '../utils/helper/constants/message.js';

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema: Schema = new Schema(
  {
    name: { type: String, trim: true, required: [true, Messages.MSG_USER_NAME_REQUIRED] },
    email: {
      type: String,
      trim: true,
      unique: true,
      required: [true, Messages.MSG_USER_EMAIL_REQUIRED],
    },
    password: { type: String, trim: true, required: [true, Messages.MSG_USER_PASSWORD_REQUIRED] },
  },
  { timestamps: true },
);

const UserModel = mongoose.models.User || mongoose.model<IUser>('User', userSchema);
export default UserModel as mongoose.Model<IUser>;
