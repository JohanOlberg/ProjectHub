import {
  ProjectProps,
  CreateProjectInput,
  StatusProject,
  type Goal,
  GoalStatus,
  CreateGoalInput,
} from './project.type.js';
import { randomUUID } from 'node:crypto';

export class Project {
  private props: Readonly<ProjectProps>;
  private constructor(project: ProjectProps) {
    this.props = structuredClone(project);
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

  getProps(): Readonly<ProjectProps> {
    return structuredClone(this.props);
  }

  addGoal(input: CreateGoalInput): Goal {
    if (this.props.status === 'CANCELED') {
      throw new Error('Project should not be canceled');
    }

    if (
      input.description.trim().length < 30 ||
      input.description.trim().length > 300
    ) {
      throw new Error('Goal description must be between 30 and 300 characters');
    }

    if (input.title.trim().length < 10 || input.title.trim().length > 100) {
      throw new Error('Goal title must be between 10 and 100 characters');
    }

    const goal: Goal = {
      ...input,
      createdAt: new Date(),
      id: randomUUID(),
      status: 'ACTIVE',
      projectId: this.props.id,
      finishedAt: null,
    };
    const newProps = {
      ...this.props,
      goals: [...this.props.goals, goal],
    };
    this.props = newProps;
    return goal;
  }

  publish() {
    if (this.props.status !== 'DRAFT') {
      throw new Error('Only draft projects can be published');
    }
    if (this.props.phaseIds.length === 0) {
      throw new Error('A project needs at least one phase to be published');
    }
    if (!this.props.goals.some((g) => g.status === 'ACTIVE')) {
      throw new Error(
        'A project needs at least one active goal to be published',
      );
    }
    const newProps: ProjectProps = {
      ...this.props,
      status: 'PUBLISHED',
    };
    this.props = newProps;
  }

  addPhase() {}

  updateProject() {}

  changestatus() {}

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
    return new Date(this.props.createdAt.getTime());
  }

  get readme(): string {
    return this.props.readme;
  }

  get authorId(): number | undefined {
    return this.props.authorId;
  }

  get phaseIds(): readonly number[] {
    return [...this.props.phaseIds];
  }

  get goals(): readonly Goal[] {
    return structuredClone(this.props.goals);
  }

  get status(): StatusProject {
    return this.props.status;
  }
}
