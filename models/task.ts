import mongoose, { Schema } from 'mongoose';
import type { Document, Types } from 'mongoose';
import { Messages } from '../utils/helper/constants/message.js';

export interface ITask extends Document {
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high';
  dueDate?: Date;
  dueTime?: string;
  userId: Types.ObjectId;
  projectId: Types.ObjectId;
  sectionId?: Types.ObjectId;
  labels: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const taskSchema: Schema = new Schema(
  {
    title: { type: String, trim: true, required: [true, Messages.MSG_TASK_TITLE_REQUIRED] },
    description: { type: String, trim: true },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'low' },
    dueDate: { type: Date },
    dueTime: { type: String },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    sectionId: { type: Schema.Types.ObjectId, ref: 'Section', default: null },
    labels: [{ type: Schema.Types.ObjectId, ref: 'Label' }],
  },
  { timestamps: true },
);

const TaskModel = mongoose.models.Task || mongoose.model<ITask>('Task', taskSchema);
export default TaskModel as mongoose.Model<ITask>;
