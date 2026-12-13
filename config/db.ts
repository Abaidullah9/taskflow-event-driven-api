import mongoose from 'mongoose';
import dotenv from 'dotenv';
import client from './redis.js';
import { producer, initKafkaTopics } from './kafka.js';

dotenv.config();

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI!);
    console.log(' MongoDB Connected ');

    await client.connect();
    console.log(' Redis Connected ');

    await initKafkaTopics();
    await producer.connect();
    console.log(' Kafka Producer Connected ');
  } catch (error) {
    console.error('Database Connection Error:', error);
    process.exit(1);
  }
}

export default connectDB;
