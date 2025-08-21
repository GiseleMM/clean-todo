import express,{ Application,json } from "express";
import {TaskController  } from "./interface/controllers/task-controller";
import { errorHandler } from "./interface/middlewares/error-handler";
const app:Application=express();
app.use(json());
app.post("/tasks",TaskController.create);
app.get("/tasks",TaskController.list);
app.patch("/tasks/:id/toggle",TaskController.toggle);

//middleware de error al final
app.use(errorHandler);
app.listen(8888,()=>console.log("server rin on http://localhost:8888"));