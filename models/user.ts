import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
    name: string;
    email: string;
    password?: string;
}

const userSchema = new Schema<IUser>({
    name: {
        type: String,
        trim: true,
        required: [true, 'Please provide name']
    },
    email: {
        type: String,
        trim: true,
        unique: true,
        required: [true, 'Please provide email']
    },
    password: {
        type: String,
        trim: true,
        required: [true, 'Please provide password']
    }
});


export default mongoose.model<IUser>('User', userSchema);