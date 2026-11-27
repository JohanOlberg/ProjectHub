export type ProjectProps = {
  id: string;
  title: string;
  description: string;
  createdAt: Date;
  readme: string;
  authorId?: number;
  phaseIds: number[];
  goals: Goal[];
  status: StatusProject;
};

export type CreateProjectInput = {
  title: string;
  description: string;
  readme: string;
  authorId?: number;
};

export type Goal = {
  id: string;
  title: string;
  description: string;
  createdAt: Date;
  finishedAt: Date | null;
  goalAt: Date | null;
  status: GoalStatus;
  projectId: string;
};

export type CreateGoalInput = {
  title: string;
  description: string;
  finishedAt: Date | null;
  goalAt: Date | null;
};

export type StatusProject = 'ACTIVE' | 'FINESHED' | 'CANCELED' | 'DRAFT';
export type GoalStatus = 'ACTIVE' | 'FINESHED' | 'CANCELED';
