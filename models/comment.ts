import mongoose, { Document, Schema, Types } from "mongoose";

export interface IComment extends Document {
  comment: string;
  userId: Types.ObjectId;
  taskId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const commentSchema = new Schema<IComment>(
  {
    comment: {
      type: String,
      minlength: [3, "Name must be at least 3 characters long"],
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    taskId: {
      type: Schema.Types.ObjectId,
      ref: "Task",
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model<IComment>("Comment", commentSchema);
