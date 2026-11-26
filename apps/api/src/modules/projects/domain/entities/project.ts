import {
  ProjectProps,
  CreateProjectInput,
  StatusProject,
  Goal,
} from './project.type';
import { randomUUID } from 'node:crypto';

export class Project {
  private props: Readonly<ProjectProps>;
  private constructor(project: ProjectProps) {
    this.props = { ...project };
  }

  static create(input: CreateProjectInput): Project {
    return new Project({
      ...input,
      id: randomUUID(),
      createdAt: new Date(),
      status: 'DRAFT',
      phaseIds: [],
      goals: [],
    });
  }

  static restore(props: ProjectProps): Project {
    return new Project(props);
  }

  getProps(): ProjectProps {
    return { ...this.props };
  }

  /** GETTERS */

  get id(): string {
    return this.props.id;
  }

  get title(): string {
    return this.props.title;
  }

  get description(): string {
    return this.props.description;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get readme(): string {
    return this.props.readme;
  }

  get authorId(): number | undefined {
    return this.props.authorId;
  }

  get phaseIds(): number[] | undefined {
    return this.props.phaseIds;
  }

  get goals(): Goal[] | undefined {
    return this.props.goals;
  }

  get status(): StatusProject {
    return this.props.status;
  }
}
