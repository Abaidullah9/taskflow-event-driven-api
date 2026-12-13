import dotenv from 'dotenv';
import { commentEventsConsumer, initKafkaTopics } from '../config/kafka.js';
import client from '../config/redis.js';

dotenv.config();

async function run() {
  if (!client.isOpen) await client.connect();
  await initKafkaTopics();
  await commentEventsConsumer.connect();
  console.log('Comment Consumer Connected');

  await commentEventsConsumer.subscribe({
    topic: 'tasks-event',
    fromBeginning: true,
  });
  console.log('Comment Consumer Subscribed to Topic: tasks-event');

  await commentEventsConsumer.run({
    eachMessage: async ({ message }) => {
      const messageValue = message.value?.toString();
      if (!messageValue) return;

      try {
        const event = JSON.parse(messageValue);

        if (!event.userId) {
          console.warn(`[Comment Consumer] Skipping event without userId: ${event.type}`);
          return;
        }

        if (event.type === 'comment-created') {
          const day = event.timestamp.slice(0, 10);
          const redisKey = `stats:user:${event.userId!}:comments:created:${day}`;
          await client.set(redisKey, 0, { EX: 172800, NX: true });
          const count = await client.incr(redisKey);
          console.log(`[Comment Consumer] comment-created -> ${redisKey} = ${count}`);
        } else if (event.type === 'comment-updated') {
          const day = event.timestamp.slice(0, 10);
          const redisKey = `stats:user:${event.userId!}:comments:updated:${day}`;
          await client.set(redisKey, 0, { EX: 172800, NX: true });
          const count = await client.incr(redisKey);
          console.log(`[Comment Consumer] comment-updated -> ${redisKey} = ${count}`);
        } else if (event.type === 'comment-deleted') {
          const day = event.timestamp.slice(0, 10);
          const redisKey = `stats:user:${event.userId!}:comments:deleted:${day}`;
          await client.set(redisKey, 0, { EX: 172800, NX: true });
          const count = await client.incr(redisKey);
          console.log(`[Comment Consumer] comment-deleted -> ${redisKey} = ${count}`);
        }
      } catch (error: unknown) {
        console.error('Error processing Comment Kafka message:', error);
      }
    },
  });
}

run().catch(console.error);
