import dotenv from 'dotenv';
import { userEventsConsumer, initKafkaTopics } from '../config/kafka.js';
import client from '../config/redis.js';

dotenv.config();

async function run() {
  if (!client.isOpen) await client.connect();
  await initKafkaTopics();
  await userEventsConsumer.connect();
  console.log('User Consumer Connected');

  await userEventsConsumer.subscribe({
    topic: 'tasks-event',
    fromBeginning: true,
  });
  console.log('User Consumer Subscribed to Topic: tasks-event');

  await userEventsConsumer.run({
    eachMessage: async ({ message }) => {
      const messageValue = message.value?.toString();
      if (!messageValue) return;

      try {
        const event = JSON.parse(messageValue);

        if (!event.userId) {
          console.warn(`[User Consumer] Skipping event without userId: ${event.type}`);
          return;
        }

        if (event.type === 'user-created') {
          const day = event.timestamp.slice(0, 10);
          const redisKey = `stats:user:${event.userId!}:user:created:${day}`;
          await client.set(redisKey, 0, { EX: 172800, NX: true });
          const count = await client.incr(redisKey);
          console.log(`[User Consumer] user-created -> ${redisKey} = ${count}`);
        } else if (event.type === 'user-logged-in') {
          const day = event.timestamp.slice(0, 10);
          const redisKey = `stats:user:${event.userId!}:user:login:${day}`;
          await client.set(redisKey, 0, { EX: 172800, NX: true });
          const count = await client.incr(redisKey);
          console.log(`[User Consumer] user-logged-in -> ${redisKey} = ${count}`);
        }
      } catch (error: unknown) {
        console.error('Error processing User Kafka message:', error);
      }
    },
  });
}

run().catch(console.error);
