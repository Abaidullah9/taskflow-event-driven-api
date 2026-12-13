import mongoose, { Schema } from 'mongoose';
import type { Document, Types } from 'mongoose';
import { Messages } from '../utils/helper/constants/message.js';

export interface IComment extends Document {
  comment: string;
  userId: Types.ObjectId;
  taskId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const commentSchema: Schema = new Schema(
  {
    comment: {
      type: String,
      minlength: [3, 'Comment must be at least 3 characters long'],
      required: [true, Messages.MSG_COMMENT_REQUIRED],
    },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    taskId: { type: Schema.Types.ObjectId, ref: 'Task', required: true },
  },
  { timestamps: true },
);

const CommentModel = mongoose.models.Comment || mongoose.model<IComment>('Comment', commentSchema);
export default CommentModel as mongoose.Model<IComment>;
