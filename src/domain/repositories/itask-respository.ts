import { Task } from "../entities/task";

export interface ITaskRepository{
    create(task:Task):Promise<Task|null>;
    findAll():Promise<Task[]|null>;
    toggle(id:string):Promise<Task|null>;
    destroy(id:string):Promise<Task|null>
}