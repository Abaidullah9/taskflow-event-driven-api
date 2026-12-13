import dotenv from 'dotenv';
import { projectEventsConsumer, initKafkaTopics } from '../config/kafka.js';
import client from '../config/redis.js';

dotenv.config();

async function run() {
  if (!client.isOpen) await client.connect();
  await initKafkaTopics();
  await projectEventsConsumer.connect();
  console.log('Project Consumer Connected');

  await projectEventsConsumer.subscribe({
    topic: 'tasks-event',
    fromBeginning: true,
  });
  console.log('Project Consumer Subscribed to Topic: tasks-event');

  await projectEventsConsumer.run({
    eachMessage: async ({ message }) => {
      const messageValue = message.value?.toString();
      if (!messageValue) return;

      try {
        const event = JSON.parse(messageValue);

        if (!event.userId) {
          console.warn(`[Project Consumer] Skipping event without userId: ${event.type}`);
          return;
        }

        if (event.type === 'project-created') {
          const day = event.timestamp.slice(0, 10);
          const redisKey = `stats:user:${event.userId!}:projects:created:${day}`;
          await client.set(redisKey, 0, { EX: 172800, NX: true });
          const count = await client.incr(redisKey);
          console.log(`[Project Consumer] project-created -> ${redisKey} = ${count}`);
        } else if (event.type === 'project-updated') {
          const day = event.timestamp.slice(0, 10);
          const redisKey = `stats:user:${event.userId!}:projects:updated:${day}`;
          await client.set(redisKey, 0, { EX: 172800, NX: true });
          const count = await client.incr(redisKey);
          console.log(`[Project Consumer] project-updated -> ${redisKey} = ${count}`);
        } else if (event.type === 'project-deleted') {
          const day = event.timestamp.slice(0, 10);
          const redisKey = `stats:user:${event.userId!}:projects:deleted:${day}`;
          await client.set(redisKey, 0, { EX: 172800, NX: true });
          const count = await client.incr(redisKey);
          console.log(`[Project Consumer] project-deleted -> ${redisKey} = ${count}`);
        }
      } catch (error: unknown) {
        console.error('Error processing Project Kafka message:', error);
      }
    },
  });
}

run().catch(console.error);
