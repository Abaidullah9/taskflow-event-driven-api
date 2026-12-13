import { Kafka } from 'kafkajs';
import dotenv from 'dotenv';
dotenv.config();

const kafka = new Kafka({
  clientId: 'todoist',
  brokers: [process.env.KAFKA_BROKER!],
});

export const producer = kafka.producer({
  allowAutoTopicCreation: true,
});

export const taskEventsConsumer = kafka.consumer({ groupId: 'task-activity' });
export const userEventsConsumer = kafka.consumer({ groupId: 'user-activity' });
export const projectEventsConsumer = kafka.consumer({ groupId: 'project-activity' });
export const sectionEventsConsumer = kafka.consumer({ groupId: 'section-activity' });
export const commentEventsConsumer = kafka.consumer({ groupId: 'comment-activity' });
export const labelEventsConsumer = kafka.consumer({ groupId: 'label-activity' });

export const initKafkaTopics = async (): Promise<void> => {
  const admin = kafka.admin();
  try {
    await admin.connect();
    const existingTopics = await admin.listTopics();
    if (!existingTopics.includes('tasks-event')) {
      await admin.createTopics({
        topics: [{ topic: 'tasks-event', numPartitions: 1, replicationFactor: 1 }],
      });
      console.log(' Created Kafka Topic: tasks-event ');
    }
  } catch (error: unknown) {
    console.error('Failed to initialize Kafka topics:', error);
  } finally {
    await admin.disconnect();
  }
};
