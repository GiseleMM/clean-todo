import { Task } from "../../domain/entities/task";
import { ITaskRepository } from "../../domain/repositories/itask-respository";
export class ListTasks {
  constructor(private taskRepo: ITaskRepository) {}
  async execute(): Promise<Task[] | null> {
    return await this.taskRepo.findAll();
  }
}
