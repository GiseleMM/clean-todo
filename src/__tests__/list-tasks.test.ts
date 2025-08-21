import { ListTasks } from "../application/use-cases/list-tasks";
import { CreateTask } from "../application/use-cases/create-task";
import { InMemoryRepository } from "../infrastructure/repositories/inmemory-task-repository";

describe("ListTasks use case",()=>{
    it("deberia retornar array vacio",async()=>{
        const repo=new InMemoryRepository();
        const listTasks=new ListTasks(repo);

        const list= await listTasks.execute();

        expect(list?.length).toBe(0);

    });
    it("deberia retornar array con 1 elemento",async()=>{
        const repo=new InMemoryRepository();
        const listTasks=new ListTasks(repo);
        const createTask=new CreateTask(repo);
        const title="test listTAsk";
        const task =await createTask.execute(title);
        const list=await listTasks.execute();

        expect(list?.length).toBe(1);
        expect(list?.[0].title).toBe(title);

        

        
    })
})