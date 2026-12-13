import redis from 'redis';
import dotenv from 'dotenv';
dotenv.config();
const client = redis.createClient({
  url: process.env.REDIS_URL as string,
});
client.on('error', (err) => {
  console.error('Redis Client Error', err);
});
client.on('connect', () => {
  console.log('Redis Client Connected');
});
export default client;
