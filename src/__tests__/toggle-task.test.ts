import { ToggleTask } from "../application/use-cases/toggle-task";
import { InMemoryRepository } from "../infrastructure/repositories/inmemory-task-repository";
import { Task } from "../domain/entities/task";
describe("ToggleTask use case",()=>{
    it("deberia cambiar a completed=true",async()=>{
        const repo=new InMemoryRepository();
        const toggleTask=new ToggleTask(repo);
        const t=new Task("1","test toggleTask");
        await repo.create(t);//si uso el caso de uso createTask el le asigna un id

        const taskEdit=await toggleTask.execute("1");
        expect(taskEdit).toHaveProperty("id");
        expect(taskEdit?.id).toBe("1");
        expect(taskEdit?.completed).toBe(true);
    })
})