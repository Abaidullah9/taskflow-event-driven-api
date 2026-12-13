import mongoose, { Schema } from 'mongoose';
import type { Document, Types } from 'mongoose';
import { Messages } from '../utils/helper/constants/message.js';

export interface ISection extends Document {
  sectionName: string;
  projectId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const sectionSchema: Schema = new Schema(
  {
    sectionName: { type: String, trim: true, required: [true, Messages.MSG_SECTION_NAME_REQUIRED] },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  },
  { timestamps: true },
);

const SectionModel = mongoose.models.Section || mongoose.model<ISection>('Section', sectionSchema);
export default SectionModel as mongoose.Model<ISection>;
