import { DeleteTask } from "../application/use-cases/delete-task";
import { ListTasks } from "../application/use-cases/list-tasks";
import { Task } from "../domain/entities/task";
import { InMemoryRepository } from "../infrastructure/repositories/inmemory-task-repository";

describe("DeleteTask use case",()=>{
    it("deberia eliminar task y retornarla",async()=>{
        const task=new Task("1","deleteTask");
        const repo=new InMemoryRepository();
        const deleteTask=new DeleteTask(repo);
        const listTasks=new ListTasks(repo);

        await repo.create(task);
        const list=await listTasks.execute();
        const destroyTask=await deleteTask.execute("1");
        expect(destroyTask?.id).toBe("1");
        expect(destroyTask?.title).toBe("deleteTask");
        expect(list?.length).toBe(0);


    })
})