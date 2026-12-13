import Project from '../models/project.js';
import client from '../config/redis.js';
import { producer } from '../config/kafka.js';
import type { ICreateProjectDto, IIdentifiableProjectDto } from '../utils/dtos/project.dto.js';

const createProject = async (projectData: ICreateProjectDto, userId: string) => {
  const project = await new Project({ name: projectData.name, userId }).save();

  await client.del(`user:${userId}:projects`);

  producer
    .send({
      topic: 'tasks-event',
      messages: [
        {
          key: userId,
          value: JSON.stringify({
            type: 'project-created',
            projectId: project.id,
            userId,
            name: project.name,
            timestamp: new Date().toISOString(),
          }),
        },
      ],
    })
    .catch((err: unknown) => {
      console.error('Kafka project creation event failed to send:', err);
    });

  return project;
};

const findAllProjects = async (userId: string) => {
  const cache = await client.get(`user:${userId}:projects`);
  if (cache) {
    return JSON.parse(cache);
  }
  const projects = await Project.find({ userId }).populate('userId', 'name email');
  await client.set(`user:${userId}:projects`, JSON.stringify(projects), { EX: 3600 });
  return projects;
};

const findProjectById = async (projectId: string) => {
  const cache = await client.get(`project:${projectId}`);
  if (cache) {
    return JSON.parse(cache);
  }
  const project = await Project.findById(projectId).populate('userId', 'name email');
  if (!project) return null;
  await client.set(`project:${projectId}`, JSON.stringify(project), { EX: 3600 });
  return project;
};

const updateProject = async (
  project: IIdentifiableProjectDto,
  projectData: Partial<ICreateProjectDto>,
) => {
  const projectId = project._id;
  const updatedProject = await Project.findByIdAndUpdate(projectId, projectData, { new: true });
  if (projectId) await client.del(`project:${projectId}`);
  const uId = project.userId;
  if (uId) await client.del(`user:${uId}:projects`);
  producer
    .send({
      topic: 'tasks-event',
      messages: [
        {
          key: uId as string,
          value: JSON.stringify({
            type: 'project-updated',
            projectId,
            userId: uId,
            timestamp: new Date().toISOString(),
          }),
        },
      ],
    })
    .catch((err: unknown) => {
      console.error('Kafka project update event failed to send:', err);
    });

  return updatedProject;
};

const deleteProject = async (project: IIdentifiableProjectDto) => {
  const projectId = project._id;
  await Project.deleteOne({ projectId });
  if (projectId) await client.del(`project:${projectId}`);
  const uId = project.userId;
  if (uId) await client.del(`user:${uId}:projects`);
  producer
    .send({
      topic: 'tasks-event',
      messages: [
        {
          key: uId as string,
          value: JSON.stringify({
            type: 'project-deleted',
            projectId,
            userId: uId,
            timestamp: new Date().toISOString(),
          }),
        },
      ],
    })
    .catch((err: unknown) => {
      console.error('Kafka project deletion event failed to send:', err);
    });

  return { id: projectId };
};

export default {
  createProject,
  findAllProjects,
  findProjectById,
  updateProject,
  deleteProject,
};
