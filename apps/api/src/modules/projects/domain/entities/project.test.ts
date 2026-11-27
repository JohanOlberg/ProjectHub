import { Project } from './project.js';
import { describe, expect, test } from '@jest/globals';
import {
  CreateGoalInput,
  CreateProjectInput,
  Goal,
  ProjectProps,
} from './project.type.js';
import { title } from 'node:process';

function makeProjectProps(): CreateProjectInput {
  const props: CreateProjectInput = {
    description: 'Its just a test in my first project',
    readme: '# too',
    title: 'My first Project Test',
    authorId: 1,
  };

  return props;
}

function makeCreateGoalInput(): CreateGoalInput {
  return {
    title: 'My first goal test',
    description: 'This is a description for my goal',
    finishedAt: null,
    goalAt: null,
  };
}

function makeFullProjectProps(): ProjectProps {
  const props: ProjectProps = {
    description: 'Its just a test in my first project',
    readme: '# too',
    title: 'My first Project Test',
    authorId: 1,
    createdAt: new Date(),
    goals: [
      {
        id: '1',
        title: 'Fake',
        description: ' about the fake goals',
        createdAt: new Date(),
        finishedAt: new Date(),
        goalAt: new Date(),
        status: 'ACTIVE',
        projectId: '1',
      },
    ],
    id: '2',
    phaseIds: [1, 2],
    status: 'ACTIVE',
  };
  return props;
}

function makeGoalmoked(): Goal {
  const props: Goal = {
    id: '1',
    title: 'Mokad',
    description: 'few words about the goals',
    createdAt: new Date(),
    finishedAt: new Date(),
    goalAt: new Date(),
    status: 'ACTIVE',
    projectId: '1',
  };

  return props;
}

describe('Project', () => {
  test('Should create a new Project as DRAFT, without goals and phases', () => {
    const newProject = Project.create(makeProjectProps());

    expect(newProject.id).toEqual(expect.any(String));
    expect(newProject.createdAt).toBeInstanceOf(Date);
    expect(newProject.status).toBe('DRAFT');
    expect(newProject.phaseIds).toEqual([]);
    expect(newProject.goals).toEqual([]);
    expect(newProject.getProps()).toMatchObject(makeProjectProps());
  });
  test('should not allow changing the status through the props snapshot', () => {
    const newProject = Project.create(makeProjectProps());
    const props = newProject.getProps();
    //@ts-expect-error - It`s a readonly test
    props.status = 'ACTIVE';

    expect(newProject.status).toBe('DRAFT');
  });
  test('should not allow changing the phases through the props snapshot', () => {
    const newProject = Project.create(makeProjectProps());
    const props = newProject.getProps();
    props.phaseIds.push(1);

    expect(newProject.phaseIds).toEqual([]);
  });
  test('should not allow changing the goals through the props snapshot', () => {
    const newProject = Project.create(makeProjectProps());
    const props = newProject.getProps();
    props.goals.push(makeGoalmoked());

    expect(newProject.goals).toEqual([]);
  });
  test('should not allow changing the phases through the getter snapshot', () => {
    const newProject = Project.create(makeProjectProps());
    const phaseIds = newProject.phaseIds;
    //@ts-expect-error - It`s a readonly test
    phaseIds.push(1);

    expect(newProject.phaseIds).toEqual([]);
  });
  test('should not allow changing the goals through the getter snapshot', () => {
    const newProject = Project.create(makeProjectProps());
    const goal = newProject.goals;
    //@ts-expect-error - It`s a readonly test
    goal.push(makeGoalmoked());

    expect(newProject.goals).toEqual([]);
  });
  test('should not allow changing the createdAt through the getter', () => {
    const project = Project.create(makeProjectProps());
    const originalTime = project.createdAt.getTime();

    const date = project.createdAt;
    date.setFullYear(2000);

    expect(project.createdAt.getTime()).toBe(originalTime);
  });
});

describe('CreateGoal', () => {
  test('Should Create a new Goal', () => {
    const project = Project.create(makeProjectProps());
    const input = makeCreateGoalInput();

    const goal = project.addGoal(input);

    expect(goal.id).toEqual(expect.any(String));
    expect(goal.createdAt).toBeInstanceOf(Date);
    expect(goal.status).toBe('ACTIVE');
    expect(goal.projectId).toBe(project.id);
    expect(goal.title).toBe(input.title);
    expect(goal.description).toBe(input.description);

    expect(project.goals).toContainEqual(goal);
  });
  test('should not add a goal to a canceled project', () => {
    const project = Project.restore({
      ...makeFullProjectProps(),
      status: 'CANCELED',
    });

    expect(() => project.addGoal(makeCreateGoalInput())).toThrow(
      'Project should not be canceled',
    );

    expect(project.goals).toHaveLength(1);
  });
  test('should not add a goal with title too short', () => {
    const project = Project.restore(makeFullProjectProps());
    const input = { ...makeCreateGoalInput(), title: 'hi' };

    expect(() => project.addGoal(input)).toThrow(
      'Goal title must be between 10 and 100 characters',
    );
  });
  test('should not add a goal with description too short', () => {
    const project = Project.restore(makeFullProjectProps());
    const input = { ...makeCreateGoalInput(), description: 'hello' };

    expect(() => project.addGoal(input)).toThrow(
      'Goal description must be between 30 and 300 characters',
    );
  });
});
