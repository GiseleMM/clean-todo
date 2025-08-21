import { Task } from "../../domain/entities/task";
import { ITaskRepository } from "../../domain/repositories/itask-respository";

export class ToggleTask {
    
  constructor(private taskRepo: ITaskRepository) {}

  async execute(id: string): Promise<Task | null> {
    return await this.taskRepo.toggle(id);
  }
}
