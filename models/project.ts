import mongoose, { Schema } from 'mongoose';
import type { Document, Types } from 'mongoose';
import { Messages } from '../utils/helper/constants/message.js';

export interface IProject extends Document {
  name: string;
  userId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema: Schema = new Schema(
  {
    name: { type: String, trim: true, required: [true, Messages.MSG_PROJECT_NAME_REQUIRED] },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

const ProjectModel = mongoose.models.Project || mongoose.model<IProject>('Project', projectSchema);
export default ProjectModel as mongoose.Model<IProject>;
