import { ITaskRepository } from "../../domain/repositories/itask-respository";

export class DeleteTask {
    constructor(private taskRepo:ITaskRepository)
    {}
    async execute(id:string)
    {
        return await this.taskRepo.destroy(id);
        
    }
}