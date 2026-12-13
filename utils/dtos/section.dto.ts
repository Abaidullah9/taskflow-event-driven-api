export interface ICreateSectionDto {
  sectionName: string;
  projectId: string;
}

export interface IIdentifiableSectionDto {
  _id: unknown;
  projectId?: unknown;
}
