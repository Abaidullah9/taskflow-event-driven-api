export interface ITaskFiltersDto {
  projectId?: string;
}

export interface ICreateTaskDto {
  title: string;
  description?: string;
  priority?: string;
  dueDate?: string | Date;
  dueTime?: string;
  projectId?: string;
  sectionId?: string;
  labels?: string[];
}

export interface IIdentifiableTaskDto {
  projectId: string;
  _id: unknown;
  userId?: unknown;
}
