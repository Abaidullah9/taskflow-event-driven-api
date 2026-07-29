import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ITask extends Document {
    title: string;
    description?: string;
    priority: "low" | "medium" | "high";
    dueDate?: Date;
    dueTime?: string;
    userId: Types.ObjectId;
    projectId: Types.ObjectId;
    sectionId?: Types.ObjectId;
    labels: Types.ObjectId[];
    createdAt: Date;
    updatedAt: Date;
}

const taskSchema = new Schema<ITask>({
    title: {
        type: String,
        trim: true,
        required: [true, 'Please provide title']
    },
    description: {
        type: String,
        trim: true
    },
    priority: {
        type: String,
        enum: ["low", "medium", "high"],
        default: "low"
    },
    dueDate: {
        type: Date,
    },
    dueTime: {
        type: String,
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    projectId: {
        type: Schema.Types.ObjectId,
        ref: 'Project',
        required: true
    },
    sectionId: {
        type: Schema.Types.ObjectId,
        ref: 'Section',
        default: null
    },
    labels: [{
        type: Schema.Types.ObjectId,
        ref: 'Label'
    }]
}, { timestamps: true });

export default mongoose.model<ITask>('Task', taskSchema);