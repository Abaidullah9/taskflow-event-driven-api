import dotenv from 'dotenv';
import { sectionEventsConsumer, initKafkaTopics } from '../config/kafka.js';
import client from '../config/redis.js';

dotenv.config();

async function run() {
  if (!client.isOpen) await client.connect();
  await initKafkaTopics();
  await sectionEventsConsumer.connect();
  console.log('Section Consumer Connected');

  await sectionEventsConsumer.subscribe({
    topic: 'tasks-event',
    fromBeginning: true,
  });
  console.log('Section Consumer Subscribed to Topic: tasks-event');

  await sectionEventsConsumer.run({
    eachMessage: async ({ message }) => {
      const messageValue = message.value?.toString();
      if (!messageValue) return;

      try {
        const event = JSON.parse(messageValue);

        if (!event.userId) {
          console.warn(`[Section Consumer] Skipping event without userId: ${event.type}`);
          return;
        }

        if (event.type === 'section-created') {
          const day = event.timestamp.slice(0, 10);
          const redisKey = `stats:user:${event.userId!}:sections:created:${day}`;
          await client.set(redisKey, 0, { EX: 172800, NX: true });
          const count = await client.incr(redisKey);
          console.log(`[Section Consumer] section-created -> ${redisKey} = ${count}`);
        } else if (event.type === 'section-updated') {
          const day = event.timestamp.slice(0, 10);
          const redisKey = `stats:user:${event.userId!}:sections:updated:${day}`;
          await client.set(redisKey, 0, { EX: 172800, NX: true });
          const count = await client.incr(redisKey);
          console.log(`[Section Consumer] section-updated -> ${redisKey} = ${count}`);
        } else if (event.type === 'section-deleted') {
          const day = event.timestamp.slice(0, 10);
          const redisKey = `stats:user:${event.userId!}:sections:deleted:${day}`;
          await client.set(redisKey, 0, { EX: 172800, NX: true });
          const count = await client.incr(redisKey);
          console.log(`[Section Consumer] section-deleted -> ${redisKey} = ${count}`);
        }
      } catch (error: unknown) {
        console.error('Error processing Section Kafka message:', error);
      }
    },
  });
}

run().catch(console.error);
