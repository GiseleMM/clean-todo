import { Task } from "../../domain/entities/task";
import { ITaskRepository } from "../../domain/repositories/itask-respository";
export class InMemoryRepository implements ITaskRepository {
  private tasks: Task[] = [];

  async create(task: Task): Promise<Task | null> {
    this.tasks.push(task);
    return task;
  }
  async findAll(): Promise<Task[] | null> {
    return this.tasks;
  }
  async toggle(id: string): Promise<Task | null> {
    const task = this.tasks.find((t) => t.id.trim() == id.trim());
    if (!task) return null;
    task.completed = !task.completed;
    return task;
  }
  async destroy(id: string): Promise<Task | null> {
    const taskIndex=this.tasks.findIndex(t=>t.id==id);
    if(taskIndex==-1) return null;
    const deleteTask=this.tasks.splice(taskIndex,1);
    return deleteTask[0];

  }
}
