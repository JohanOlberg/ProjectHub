import { Project } from './project.js';
import { describe, expect, test } from '@jest/globals';
import {
  CreateGoalInput,
  CreateProjectInput,
  Goal,
  ProjectProps,
} from './project.type.js';

// ---------------------------------------------------------------------------
// Test data helpers
// Each helper returns a fresh object, so tests never share state.
// Use spread to override only the field a test cares about:
//   Project.restore({ ...makeFullProjectProps(), status: 'CANCELED' })
// ---------------------------------------------------------------------------

/** Input used by Project.create (only the fields the user provides). */
function makeCreateProjectInput(): CreateProjectInput {
  return {
    title: 'My first Project Test',
    description: "It's just a test for my first project",
    readme: '# Readme',
    authorId: 1,
  };
}

/** Input used by project.addGoal (only the fields the user provides). */
function makeCreateGoalInput(): CreateGoalInput {
  return {
    title: 'My first goal test',
    description: 'This is a description for my goal',
    goalAt: null,
  };
}

/**
 * Full persisted state used by Project.restore.
 * By default: a DRAFT project with one ACTIVE goal and two phases,
 * which means it is valid to be published.
 */
function makeFullProjectProps(): ProjectProps {
  return {
    id: '2',
    title: 'My first Project Test',
    description: "It's just a test for my first project",
    readme: '# Readme',
    authorId: 1,
    createdAt: new Date(),
    status: 'DRAFT',
    phaseIds: [1, 2],
    goals: [
      {
        id: '1',
        title: 'Fake goal',
        description: 'About the fake goal',
        createdAt: new Date(),
        finishedAt: new Date(),
        goalAt: new Date(),
        status: 'ACTIVE',
        projectId: '2',
      },
    ],
  };
}

/** A complete Goal, useful when a test needs to build its own goals list. */
function makeMockGoal(): Goal {
  return {
    id: '1',
    title: 'Mock goal',
    description: 'A few words about the goal',
    createdAt: new Date(),
    finishedAt: new Date(),
    goalAt: new Date(),
    status: 'ACTIVE',
    projectId: '1',
  };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('Project', () => {
  describe('create', () => {
    test('should create a new project as DRAFT, without goals and phases', () => {
      const project = Project.create(makeCreateProjectInput());

      expect(project.id).toEqual(expect.any(String));
      expect(project.createdAt).toBeInstanceOf(Date);
      expect(project.status).toBe('DRAFT');
      expect(project.phaseIds).toEqual([]);
      expect(project.goals).toEqual([]);
      // The user input must be preserved as it was provided
      expect(project.getProps()).toMatchObject(makeCreateProjectInput());
    });
  });

  // Getters and getProps must return copies, so code outside the entity
  // can never change its internal state.
  describe('immutability', () => {
    test('should not allow changing the status through the props snapshot', () => {
      const project = Project.create(makeCreateProjectInput());
      const props = project.getProps();
      // @ts-expect-error - status is readonly, the compiler must block this
      props.status = 'ACTIVE';

      expect(project.status).toBe('DRAFT');
    });

    test('should not allow changing the phases through the props snapshot', () => {
      const project = Project.create(makeCreateProjectInput());
      const props = project.getProps();
      // No ts-expect-error here: Readonly is shallow, so push compiles.
      // The structuredClone in getProps is what protects the entity.
      props.phaseIds.push(1);

      expect(project.phaseIds).toEqual([]);
    });

    test('should not allow changing the goals through the props snapshot', () => {
      const project = Project.create(makeCreateProjectInput());
      const props = project.getProps();
      props.goals.push(makeMockGoal());

      expect(project.goals).toEqual([]);
    });

    test('should not allow changing the phases through the getter', () => {
      const project = Project.create(makeCreateProjectInput());
      const phaseIds = project.phaseIds;
      // @ts-expect-error - the getter returns a readonly array
      phaseIds.push(1);

      expect(project.phaseIds).toEqual([]);
    });

    test('should not allow changing the goals through the getter', () => {
      const project = Project.create(makeCreateProjectInput());
      const goals = project.goals;
      // @ts-expect-error - the getter returns a readonly array
      goals.push(makeMockGoal());

      expect(project.goals).toEqual([]);
    });

    test('should not allow changing the createdAt through the getter', () => {
      const project = Project.create(makeCreateProjectInput());
      // Save the original instant as a number, so it cannot be changed
      const originalTime = project.createdAt.getTime();

      const date = project.createdAt;
      date.setFullYear(2000);

      expect(project.createdAt.getTime()).toBe(originalTime);
    });
  });

  describe('addGoal', () => {
    test('should add a new ACTIVE goal to the project', () => {
      const project = Project.create(makeCreateProjectInput());
      const input = makeCreateGoalInput();

      const goal = project.addGoal(input);

      expect(goal.id).toEqual(expect.any(String));
      expect(goal.createdAt).toBeInstanceOf(Date);
      expect(goal.status).toBe('ACTIVE');
      expect(goal.projectId).toBe(project.id);
      expect(goal.title).toBe(input.title);
      expect(goal.description).toBe(input.description);
      // The returned goal must be the same one stored in the project
      expect(project.goals).toContainEqual(goal);
    });

    test('should not add a goal to a canceled project', () => {
      const project = Project.restore({
        ...makeFullProjectProps(),
        status: 'CANCELED',
      });
      const goalsCountBefore = project.goals.length;

      expect(() => project.addGoal(makeCreateGoalInput())).toThrow(
        'Project should not be canceled',
      );
      // A failed operation must not change the project
      expect(project.goals).toHaveLength(goalsCountBefore);
    });

    test('should not add a goal with a title that is too short', () => {
      const project = Project.restore(makeFullProjectProps());
      const input = { ...makeCreateGoalInput(), title: 'hi' };

      expect(() => project.addGoal(input)).toThrow(
        'Goal title must be between 10 and 100 characters',
      );
    });

    test('should not add a goal with a description that is too short', () => {
      const project = Project.restore(makeFullProjectProps());
      const input = { ...makeCreateGoalInput(), description: 'hello' };

      expect(() => project.addGoal(input)).toThrow(
        'Goal description must be between 30 and 300 characters',
      );
    });
  });

  describe('publish', () => {
    test('should not publish a project without at least one active goal', () => {
      const project = Project.restore({
        ...makeFullProjectProps(),
        // Replace the whole goals list with a single canceled goal
        goals: [{ ...makeMockGoal(), status: 'CANCELED' }],
      });

      expect(() => project.publish()).toThrow(
        'A project needs at least one active goal to be published',
      );
    });

    test('should not publish a project without at least one phase', () => {
      const project = Project.restore({
        ...makeFullProjectProps(),
        phaseIds: [],
      });

      expect(() => project.publish()).toThrow(
        'A project needs at least one phase to be published',
      );
    });

    test('should not publish a project that is not a draft', () => {
      const project = Project.restore(makeFullProjectProps());
      // First publish is valid and moves the project out of DRAFT
      project.publish();

      expect(() => project.publish()).toThrow(
        'Only draft projects can be published',
      );
    });
  });
});
