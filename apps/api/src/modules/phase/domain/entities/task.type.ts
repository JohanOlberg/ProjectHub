export type NewTask = {
  title: string;
  descricao: string;
  createdAt: Date;
  readme: string;
  authorId: number;
  phaseId: number[];
  goals: Goal[];
  status: StatusTask;
};

export type Goal = {
  title: string;
  description: string;
  createdAt: Date;
  finnishedAt: Date;
  goalAt: Date;
  status: GoalStatus;
};

export type StatusTask = 'ACTIVE' | 'FINESHED' | 'CANCELED' | 'DRAFT';
export type GoalStatus = 'ACTIVE' | 'FINESHED' | 'CANCELED';
