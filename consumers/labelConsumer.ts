import dotenv from 'dotenv';
import { labelEventsConsumer, initKafkaTopics } from '../config/kafka.js';
import client from '../config/redis.js';

dotenv.config();

async function run() {
  if (!client.isOpen) await client.connect();
  await initKafkaTopics();
  await labelEventsConsumer.connect();
  console.log('Label Consumer Connected');

  await labelEventsConsumer.subscribe({
    topic: 'tasks-event',
    fromBeginning: true,
  });
  console.log('Label Consumer Subscribed to Topic: tasks-event');

  await labelEventsConsumer.run({
    eachMessage: async ({ message }) => {
      const messageValue = message.value?.toString();
      if (!messageValue) return;

      try {
        const event = JSON.parse(messageValue);

        if (!event.userId) {
          console.warn(`[Label Consumer] Skipping event without userId: ${event.type}`);
          return;
        }

        if (event.type === 'label-created') {
          const day = event.timestamp.slice(0, 10);
          const redisKey = `stats:user:${event.userId!}:labels:created:${day}`;
          await client.set(redisKey, 0, { EX: 172800, NX: true });
          const count = await client.incr(redisKey);
          console.log(`[Label Consumer] label-created -> ${redisKey} = ${count}`);
        } else if (event.type === 'label-updated') {
          const day = event.timestamp.slice(0, 10);
          const redisKey = `stats:user:${event.userId!}:labels:updated:${day}`;
          await client.set(redisKey, 0, { EX: 172800, NX: true });
          const count = await client.incr(redisKey);
          console.log(`[Label Consumer] label-updated -> ${redisKey} = ${count}`);
        } else if (event.type === 'label-deleted') {
          const day = event.timestamp.slice(0, 10);
          const redisKey = `stats:user:${event.userId!}:labels:deleted:${day}`;
          await client.set(redisKey, 0, { EX: 172800, NX: true });
          const count = await client.incr(redisKey);
          console.log(`[Label Consumer] label-deleted -> ${redisKey} = ${count}`);
        }
      } catch (error: unknown) {
        console.error('Error processing Label Kafka message:', error);
      }
    },
  });
}

run().catch(console.error);
