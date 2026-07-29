import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IProject extends Document {
    name: string;
    userId: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const projectSchema = new Schema<IProject>({
    name: {
        type: String,
        trim: true,
        required: [true, 'Please provide name']
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, { timestamps: true });

export default mongoose.model<IProject>('Project', projectSchema);