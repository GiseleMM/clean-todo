import { CreateTask } from "../application/use-cases/create-task";
import { InMemoryRepository } from "../infrastructure/repositories/inmemory-task-repository";
//test caso de uso y entidades
describe("CreateTask useCase",()=>{
    it("debria crear una tarea con id y completed=false",async()=>{

        const repo= new InMemoryRepository();
        const createTask=new CreateTask(repo);
        const title="clean architecture"

        const task=await createTask.execute(title);
        expect(task).toHaveProperty("id");
        expect(task?.title).toBe(title);
        expect(task?.completed).toBeFalsy();
    
    });
    it("deberia no crear tarea",async ()=>{
        const repo=new InMemoryRepository();
        const createTask= new CreateTask(repo);
        const title=" ho  ";
       
        await expect(createTask.execute(title)).rejects.toThrow("ERRROR CREATE TASK TITLE INVALID");
       
    })
})