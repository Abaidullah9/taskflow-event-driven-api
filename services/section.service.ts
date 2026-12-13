import Section from '../models/section.js';
import client from '../config/redis.js';
import { producer } from '../config/kafka.js';
import type { ICreateSectionDto, IIdentifiableSectionDto } from '../utils/dtos/section.dto.js';

const createSection = async (sectionData: ICreateSectionDto, userId: string) => {
  const section = await new Section({
    sectionName: sectionData.sectionName,
    projectId: sectionData.projectId,
  }).save();

  await client.del(`project:${sectionData.projectId}:sections`);

  producer
    .send({
      topic: 'tasks-event',
      messages: [
        {
          key: userId,
          value: JSON.stringify({
            type: 'section-created',
            sectionId: section.id,
            userId,
            projectId: sectionData.projectId,
            timestamp: new Date().toISOString(),
          }),
        },
      ],
    })
    .catch((err: unknown) => {
      console.error('Kafka section creation event failed to send:', err);
    });
  return section;
};

const findAllSections = async (projectId: string) => {
  const cacheKey = `project:${projectId}:sections`;
  const cachedSections = await client.get(cacheKey);
  if (cachedSections) {
    return JSON.parse(cachedSections);
  }
  const sections = await Section.find({ projectId }).populate('projectId', 'name');
  await client.set(cacheKey, JSON.stringify(sections), { EX: 3600 });
  return sections;
};

const findSectionById = async (sectionId: string) => {
  const cacheKey = `section:${sectionId}`;
  const cached = await client.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }
  const section = await Section.findById(sectionId).populate('projectId');
  if (!section) return null;
  await client.set(cacheKey, JSON.stringify(section), { EX: 3600 });
  return section;
};

const updateSection = async (
  section: IIdentifiableSectionDto,
  sectionData: Partial<ICreateSectionDto>,
) => {
  const sectionId = section._id;
  const updated = await Section.findByIdAndUpdate(sectionId, sectionData, { new: true });
  const project = section.projectId as { _id?: unknown; userId?: unknown } | undefined;
  const pId = project?._id;
  if (pId) await client.del(`project:${pId}:sections`);
  await client.del(`section:${sectionId}`);

  producer
    .send({
      topic: 'tasks-event',
      messages: [
        {
          key: project?.userId as string,
          value: JSON.stringify({
            type: 'section-updated',
            sectionId,
            userId: project?.userId,
            projectId: pId,
            timestamp: new Date().toISOString(),
          }),
        },
      ],
    })
    .catch((err: unknown) => {
      console.error('Kafka section update event failed to send:', err);
    });

  return updated;
};

const deleteSection = async (section: IIdentifiableSectionDto) => {
  const sectionId = section._id;
  await Section.deleteOne({ sectionId });
  const project = section.projectId as { _id?: unknown; userId?: unknown } | undefined;
  const pId = project?._id;
  if (pId) await client.del(`project:${pId}:sections`);
  await client.del(`section:${sectionId}`);

  producer
    .send({
      topic: 'tasks-event',
      messages: [
        {
          key: project?.userId as string,
          value: JSON.stringify({
            type: 'section-deleted',
            sectionId,
            userId: project?.userId,
            projectId: pId,
            timestamp: new Date().toISOString(),
          }),
        },
      ],
    })
    .catch((err: unknown) => {
      console.error('Kafka section deletion event failed to send:', err);
    });

  return { id: sectionId };
};

export default {
  createSection,
  findAllSections,
  findSectionById,
  updateSection,
  deleteSection,
};
