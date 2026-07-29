import mongoose, { Document, Schema, Types } from "mongoose";

export interface ILabel extends Document {
  label: string;
  userId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const labelSchema = new Schema<ILabel>(
  {
    label: {
      type: String,
      minlength: [3, "Name must be at least 3 characters long"],
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model<ILabel>("Label", labelSchema);
