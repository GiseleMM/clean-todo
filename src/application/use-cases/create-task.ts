import { v4 as uuidv4 } from "uuid";
import { ITaskRepository } from "../../domain/repositories/itask-respository";
import { Task } from "../../domain/entities/task";
import { ValidationError } from "../../domain/errors/validation-error";
export class CreateTask {
  constructor(private taskRepo: ITaskRepository) { }

  async execute(title: string): Promise<Task | null> {
    if (!title || title.trim().length < 3)
      // throw new Error("ERRROR CREATE TASK TITLE INVALID");
      throw new ValidationError("ERRROR CREATE TASK TITLE INVALID");
    // si alguien intenta crear una tarea inválida, el caso de uso lanza un Error. En Clean Architecture esto es correcto porque las reglas de negocio están en la capa de Application (Use Case).
    const task = new Task(uuidv4(), title);
    return await this.taskRepo.create(task);
  }
}
