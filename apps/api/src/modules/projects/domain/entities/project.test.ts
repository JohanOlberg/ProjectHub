import { Project } from "./project.js";
import {describe, expect, test} from '@jest/globals';
import { CreateProjectInput, Goal, ProjectProps } from "./project.type.js";

function makeProjectProps():CreateProjectInput{

    const props:CreateProjectInput = {
        description:"Its just a test",
        readme:"# too",
        title:"Project Test",
        authorId:1}

        return props
    
}

function makeFullProjectProps():ProjectProps{
    const props:ProjectProps = {
        description:"Its just a test",
        readme:"# too",
        title:"Project Test",
        authorId:1,
        createdAt: new Date(),
        goals: [{
            id: "1",
            title: "Fake",
            description: " about the fake goals",
            createdAt: new Date(),
            finnishedAt: new Date(),
            goalAt: new Date(),
            status: "ACTIVE"
        }],
        id:"2",
        phaseIds:[1,2],
        status:"ACTIVE"
    }
    return props
}

function makeGoalmoked():Goal{

    const props:Goal = {
        id: "1",
        title: "Mokad",
        description: "few words about the goals",
        createdAt: new Date(),
        finnishedAt: new Date(),
        goalAt: new Date(),
        status: "ACTIVE"
    }

        return props
    
}

describe("Project",()=>{
    test("Should create a new Project as DRAFT, without goals and phases",()=>{
        const newProject = Project.create(makeProjectProps())
        
        expect(newProject.id).toEqual(expect.any(String))
        expect(newProject.createdAt).toBeInstanceOf(Date)
        expect(newProject.status).toBe("DRAFT")
        expect(newProject.phaseIds).toEqual([])
        expect(newProject.goals).toEqual([])
        expect(newProject.getProps()).toMatchObject(makeProjectProps())
    })
    test("should not allow changing the status through the props snapshot",()=>{
        const newProject = Project.create(makeProjectProps())
        const props = newProject.getProps()
        //@ts-expect-error - It`s a readonly test
        props.status = "ACTIVE"

        expect(newProject.status).toBe("DRAFT")
    })
     test("should not allow changing the phases through the props snapshot",()=>{
        const newProject = Project.create(makeProjectProps())
        const props = newProject.getProps()
        props.phaseIds.push(1)

        expect(newProject.phaseIds).toEqual([])
    })
    test("should not allow changing the goals through the props snapshot",()=>{
        const newProject = Project.create(makeProjectProps())
        const props = newProject.getProps()
        props.goals.push(makeGoalmoked())

        expect(newProject.goals).toEqual([])
    })
     test("should not allow changing the phases through the getter snapshot",()=>{
        const newProject = Project.create(makeProjectProps())
        const phaseIds = newProject.phaseIds
        //@ts-expect-error - It`s a readonly test
        phaseIds.push(1)

        expect(newProject.phaseIds).toEqual([])
    })
    test("should not allow changing the goals through the getter snapshot",()=>{
        const newProject = Project.create(makeProjectProps())
        const goal = newProject.goals
        //@ts-expect-error - It`s a readonly test
        goal.push(makeGoalmoked())

        expect(newProject.goals).toEqual([])
    })
     test("should not allow changing the createdAt through the getter", () => {
  const project = Project.create(makeProjectProps())
  const originalTime = project.createdAt.getTime()

  const date = project.createdAt
  date.setFullYear(2000)

  expect(project.createdAt.getTime()).toBe(originalTime)
})
    
})