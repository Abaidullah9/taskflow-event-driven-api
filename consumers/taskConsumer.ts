import dotenv from 'dotenv';
import { taskEventsConsumer, initKafkaTopics } from '../config/kafka.js';
import client from '../config/redis.js';

dotenv.config();

async function run() {
  if (!client.isOpen) await client.connect();
  await initKafkaTopics();
  await taskEventsConsumer.connect();
  console.log('Task Consumer Connected');

  await taskEventsConsumer.subscribe({
    topic: 'tasks-event',
    fromBeginning: true,
  });
  console.log('Subscribed to Topic: tasks-event');

  await taskEventsConsumer.run({
    eachMessage: async ({ message }) => {
      const messageValue = message.value?.toString();
      if (!messageValue) return;

      try {
        const event = JSON.parse(messageValue);

        if (!event.userId) {
          console.warn(`[Task Consumer] Skipping event without userId: ${event.type}`);
          return;
        }

        if (event.type === 'task-created') {
          const day = event.timestamp.slice(0, 10);
          const redisKey = `stats:user:${event.userId!}:tasks:created:${day}`;
          await client.set(redisKey, 0, { EX: 172800, NX: true });
          const count = await client.incr(redisKey);
          console.log(`[Task Consumer] task-created -> ${redisKey} = ${count}`);
        } else if (event.type === 'task-updated') {
          const day = event.timestamp.slice(0, 10);
          const redisKey = `stats:user:${event.userId!}:tasks:updated:${day}`;
          await client.set(redisKey, 0, { EX: 172800, NX: true });
          const count = await client.incr(redisKey);
          console.log(`[Task Consumer] task-updated -> ${redisKey} = ${count}`);
        } else if (event.type === 'task-deleted') {
          const day = event.timestamp.slice(0, 10);
          const redisKey = `stats:user:${event.userId!}:tasks:deleted:${day}`;
          await client.set(redisKey, 0, { EX: 172800, NX: true });
          const count = await client.incr(redisKey);
          console.log(`[Task Consumer] task-deleted -> ${redisKey} = ${count}`);
        }
      } catch (error: unknown) {
        console.error('Error processing Kafka message:', error);
      }
    },
  });
}

run().catch(console.error);
