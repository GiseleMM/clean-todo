import { Request, Response } from "express";
import { InMemoryRepository } from "../../infrastructure/repositories/inmemory-task-repository";
import { CreateTask } from "../../application/use-cases/create-task";
import { ListTasks } from "../../application/use-cases/list-tasks";
import { ToggleTask } from "../../application/use-cases/toggle-task";
import { Task } from "../../domain/entities/task";
import { DeleteTask } from "../../application/use-cases/delete-task";

const inMemoryRepo = new InMemoryRepository();
const createTask = new CreateTask(inMemoryRepo);
const listTasks = new ListTasks(inMemoryRepo);
const toggleTask = new ToggleTask(inMemoryRepo);
const deleteTask = new DeleteTask(inMemoryRepo);

export class TaskController {
  static async create(req: Request, res: Response) {
    const { title } = req.body;
    let task: null | Task = null;
    try {
      task = await createTask.execute(title);

    } catch (error: any) {
      res.json({ ok: true, data: error.message });
    }
    res.json({ ok: true, data: task });
  }
  static async list(req: Request, res: Response) {
    //puedo usar el repo si no lo tengo implementado el caso de uso
    const tasks = await inMemoryRepo.findAll();
    res.json({ ok: true, data: tasks });
  }
  static async toggle(req: Request, res: Response) {
    const { id } = req.params;
    const task = await toggleTask.execute(id);
    if (!task)
      return res.status(404).json({ ok: false, data: "not found task" });
    return res.json({ ok: true, data: task });
  }

  static async destroy(req: Request, res: Response) {
    const { id } = req.params;
    const taskDelete = await deleteTask.execute(id);
    if (!taskDelete) return res.status(404).json({ ok: false, data: "not found" });

    res.json({ ok: true, data: deleteTask });
  }
}
