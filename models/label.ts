import mongoose, { Schema } from 'mongoose';
import type { Document, Types } from 'mongoose';
import { Messages } from '../utils/helper/constants/message.js';

export interface ILabel extends Document {
  label: string;
  userId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const labelSchema: Schema = new Schema(
  {
    label: {
      type: String,
      minlength: [3, 'Label must be at least 3 characters long'],
      required: [true, Messages.MSG_LABEL_NAME_REQUIRED],
    },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

const LabelModel = mongoose.models.Label || mongoose.model<ILabel>('Label', labelSchema);
export default LabelModel as mongoose.Model<ILabel>;
