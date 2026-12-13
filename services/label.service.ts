import Label from '../models/label.js';
import client from '../config/redis.js';
import { producer } from '../config/kafka.js';
import type { ICreateLabelDto, IIdentifiableLabelDto } from '../utils/dtos/label.dto.js';

const createLabel = async (labelData: ICreateLabelDto, userId: string) => {
  const label = await new Label({ label: labelData.label, userId }).save();

  await client.del(`user:${userId}:labels`);

  producer
    .send({
      topic: 'tasks-event',
      messages: [
        {
          key: userId,
          value: JSON.stringify({
            type: 'label-created',
            labelId: label.id,
            userId,
            label: label.label,
            timestamp: new Date().toISOString(),
          }),
        },
      ],
    })
    .catch((err: unknown) => {
      console.error('Kafka label creation event failed to send:', err);
    });

  return label;
};

const findAllLabels = async (userId: string) => {
  const cacheKey = `user:${userId}:labels`;
  const cached = await client.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }
  const labels = await Label.find({ userId }).populate('userId', 'name email');
  await client.set(cacheKey, JSON.stringify(labels), { EX: 3600 });
  return labels;
};

const findLabelById = async (labelId: string) => {
  const cacheKey = `label:${labelId}`;
  const cached = await client.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }
  const label = await Label.findById(labelId).populate('userId', 'name email');
  if (!label) return null;
  await client.set(cacheKey, JSON.stringify(label), { EX: 3600 });
  return label;
};

const updateLabel = async (label: IIdentifiableLabelDto, labelData: Partial<ICreateLabelDto>) => {
  const labelId = label._id;
  const updated = await Label.findByIdAndUpdate(labelId, labelData, { new: true });
  const uId = label.userId;
  if (uId) await client.del(`user:${uId}:labels`);
  await client.del(`label:${labelId}`);
  producer
    .send({
      topic: 'tasks-event',
      messages: [
        {
          key: uId as string,
          value: JSON.stringify({
            type: 'label-updated',
            labelId,
            userId: uId,
            timestamp: new Date().toISOString(),
          }),
        },
      ],
    })
    .catch((err: unknown) => {
      console.error('Kafka label update event failed to send:', err);
    });

  return updated;
};

const deleteLabel = async (label: IIdentifiableLabelDto) => {
  const labelId = label._id;
  await Label.deleteOne({ labelId });
  const uId = label.userId;
  if (uId) await client.del(`user:${uId}:labels`);
  await client.del(`label:${labelId}`);
  producer
    .send({
      topic: 'tasks-event',
      messages: [
        {
          key: uId as string,
          value: JSON.stringify({
            type: 'label-deleted',
            labelId,
            userId: uId,
            timestamp: new Date().toISOString(),
          }),
        },
      ],
    })
    .catch((err: unknown) => {
      console.error('Kafka label deletion event failed to send:', err);
    });

  return { id: labelId };
};

export default {
  createLabel,
  findAllLabels,
  findLabelById,
  updateLabel,
  deleteLabel,
};
