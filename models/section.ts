import mongoose, { Document, Types } from 'mongoose';

export interface ISection extends Document {
    sectionName: string;
    projectId: Types.ObjectId;
}

const sectionSchema = new mongoose.Schema<ISection>({
    sectionName: {
        type: String,
        trim: true,
        required: [true, 'Please provide name']
    },
    projectId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: true
    }
}, { timestamps: true })

export default mongoose.model<ISection>('Section', sectionSchema);