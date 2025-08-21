import { Task } from "../../domain/entities/task";
import { NotFoundError } from "../../domain/errors/not-found-error";
import { ITaskRepository } from "../../domain/repositories/itask-respository";
import fs from "node:fs/promises";

const filePath = "tasks.json";
export class JsonTaskRepository implements ITaskRepository {
    private async readFile(): Promise<Task[]> {
        try {
            const data = await fs.readFile(filePath, "utf-8");
            const jsonData = JSON.parse(data) as Task[];
            return jsonData;

        } catch (error: any) {
            if (error.message == "ENOENT") return [];
            throw error;
        }

    }
    private async writeFile(task: Task[]) {
        const json = JSON.stringify(task, null, 2);
        await fs.writeFile(filePath, json);

    }
    async create(task: Task): Promise<Task | null> {
        const tasks = await this.readFile();
        tasks.push(task);
        await this.writeFile(tasks);
        return task;

    }
    async findAll(): Promise<Task[] | null> {
        const tasks = await this.readFile();
        return tasks;
    }
    async toggle(id: string): Promise<Task | null> {
        const tasks = await this.readFile();
        const index = tasks.findIndex(t => t.id == id);
        // if (index == -1) return null;
        if(index===-1) throw new NotFoundError("task not found");
        
        tasks[index].completed = !tasks[index].completed;
        await this.writeFile(tasks);
        return tasks[index];
    }
    async destroy(id: string): Promise<Task | null> {
        const tasks = await this.readFile();
        const index = tasks.findIndex(t => t.id == id);
        if (index == -1) return null;
        const deleteTask = tasks.splice(index, 1);

        await this.writeFile(tasks);
        return deleteTask[0];
    }

}