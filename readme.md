
# 🟢 Paso 1: Definir las capas de Clean Architecture

Vamos a usar 4 capas básicas:

1. **Entities (Domain/Entities)**

   * Representan el modelo de negocio puro (ej: `Task`).
   * No dependen de nada externo.

2. **Use Cases (Application/UseCases)**

   * Contienen la lógica de negocio (ej: crear, listar, completar tareas).
   * Usan interfaces (puertos) para interactuar con repositorios.

3. **Infrastructure (Infra/Repositories, Infra/Database)**

   * Implementa los repositorios (ej: en memoria, JSON, DB).
   * Aquí sí usamos dependencias externas.

4. **Interface/Delivery (Controllers/Express)**

   * Entrada/salida de la aplicación (ej: API REST con Express).
   * Llama a los casos de uso.

---

# 🟢 Paso 2: Estructura de carpetas

Propuesta mínima:

```
todo-clean-arch/
 ├── src/
 │   ├── domain/
 │   │    └── entities/
 │   │         └── Task.ts
 │   ├── application/
 │   │    └── use-cases/
 │   │         ├── CreateTask.ts
 │   │         ├── ListTasks.ts
 │   │         └── ToggleTask.ts
 │   ├── infrastructure/
 │   │    └── repositories/
 │   │         └── InMemoryTaskRepository.ts
 │   ├── interface/
 │   │    └── controllers/
 │   │         └── TaskController.ts
 │   └── server.ts
 ├── package.json
 └── tsconfig.json
```

---

# 🟢 Paso 3: Primer código base

### **1. Entidad (`Task.ts`)**

```ts
// src/domain/entities/Task.ts
export class Task {
  constructor(
    public id: string,
    public title: string,
    public completed: boolean = false
  ) {}
}
```

---

### **2. Puerto (interface del repositorio)**

```ts
// src/domain/repositories/ITaskRepository.ts
import { Task } from "../entities/Task";

export interface ITaskRepository {
  create(task: Task): Promise<Task>;
  findAll(): Promise<Task[]>;
  toggle(id: string): Promise<Task | null>;
}
```

---

### **3. Caso de uso: Crear tarea**

```ts
// src/application/use-cases/CreateTask.ts
import { Task } from "../../domain/entities/Task";
import { ITaskRepository } from "../../domain/repositories/ITaskRepository";
import { v4 as uuidv4 } from "uuid";

export class CreateTask {
  constructor(private taskRepo: ITaskRepository) {}

  async execute(title: string): Promise<Task> {
    const task = new Task(uuidv4(), title);
    return await this.taskRepo.create(task);
  }
}
```

---

### **4. Infraestructura: Repositorio en memoria**

```ts
// src/infrastructure/repositories/InMemoryTaskRepository.ts
import { Task } from "../../domain/entities/Task";
import { ITaskRepository } from "../../domain/repositories/ITaskRepository";

export class InMemoryTaskRepository implements ITaskRepository {
  private tasks: Task[] = [];

  async create(task: Task): Promise<Task> {
    this.tasks.push(task);
    return task;
  }

  async findAll(): Promise<Task[]> {
    return this.tasks;
  }

  async toggle(id: string): Promise<Task | null> {
    const task = this.tasks.find(t => t.id === id);
    if (!task) return null;
    task.completed = !task.completed;
    return task;
  }
}
```

---

### **5. Controller (con Express)**

```ts
// src/interface/controllers/TaskController.ts
import { Request, Response } from "express";
import { CreateTask } from "../../application/use-cases/CreateTask";
import { InMemoryTaskRepository } from "../../infrastructure/repositories/InMemoryTaskRepository";

const repo = new InMemoryTaskRepository();
const createTask = new CreateTask(repo);

export class TaskController {
  static async create(req: Request, res: Response) {
    const { title } = req.body;
    const task = await createTask.execute(title);
    res.json(task);
  }

  static async list(req: Request, res: Response) {
    const tasks = await repo.findAll();
    res.json(tasks);
  }

  static async toggle(req: Request, res: Response) {
    const { id } = req.params;
    const task = await repo.toggle(id);
    if (!task) return res.status(404).json({ error: "Task not found" });
    res.json(task);
  }
}
```

---

### **6. Servidor Express**

```ts
// src/server.ts
import express from "express";
import { TaskController } from "./interface/controllers/TaskController";

const app = express();
app.use(express.json());

app.post("/tasks", TaskController.create);
app.get("/tasks", TaskController.list);
app.patch("/tasks/:id/toggle", TaskController.toggle);

app.listen(3000, () => {
  console.log("🚀 Server running on http://localhost:3000");
});
```

---

# 🟢 Paso 4: Probar la API

Ejecutás:

```bash
npm init -y
npm install express uuid
npm install -D typescript ts-node-dev @types/node @types/express
npx tsc --init
```

Luego:

```bash
npx ts-node-dev src/server.ts
```

Y probás con Postman o curl:

```bash
# Crear tarea
POST http://localhost:3000/tasks
{ "title": "Aprender Clean Architecture" }

# Listar tareas
GET http://localhost:3000/tasks

# Cambiar estado
PATCH http://localhost:3000/tasks/{id}/toggle
```

---

👉 Esta es la **versión 1** de tu To-Do con Clean Architecture.
Después podemos mejorarla:

* agregar validaciones,
* guardar en JSON o DB,
* tests unitarios,
* casos de uso extra (borrar tareas).

---

¿Querés que en el próximo paso te muestre cómo hacer **tests unitarios con Jest** para los casos de uso, o preferís antes agregar **persistencia en archivo JSON**?
¡Perfecto! 🙌 Vamos a agregar **tests unitarios con Jest** para probar los **casos de uso**.
En Clean Architecture lo ideal es testear la lógica de negocio (use cases y entidades), no Express ni la DB directamente.

---

# 🟢 Paso 1: Instalar Jest + configuración

Ejecutá en tu proyecto:

```bash
npm install -D jest ts-jest @types/jest
npx ts-jest config:init
```

Esto va a generar un archivo `jest.config.js` listo para usar con TypeScript.

En `package.json`, agregá el script:

```json
"scripts": {
  "test": "jest"
}
```

---

# 🟢 Paso 2: Crear archivo de test

Creamos una carpeta `__tests__` para los tests unitarios:

```
src/
 ├── application/
 │    └── use-cases/
 │         └── CreateTask.ts
 ├── infrastructure/
 │    └── repositories/
 │         └── InMemoryTaskRepository.ts
 └── __tests__/
      └── CreateTask.test.ts
```

---

# 🟢 Paso 3: Escribir el test

### **Test del caso de uso `CreateTask`**

```ts
// src/__tests__/CreateTask.test.ts
import { CreateTask } from "../application/use-cases/CreateTask";
import { InMemoryTaskRepository } from "../infrastructure/repositories/InMemoryTaskRepository";

describe("CreateTask Use Case", () => {
  it("debería crear una tarea con un id y completed=false", async () => {
    const repo = new InMemoryTaskRepository();
    const createTask = new CreateTask(repo);

    const task = await createTask.execute("Aprender Clean Architecture");

    expect(task).toHaveProperty("id");
    expect(task.title).toBe("Aprender Clean Architecture");
    expect(task.completed).toBe(false);

    const allTasks = await repo.findAll();
    expect(allTasks.length).toBe(1);
    expect(allTasks[0].title).toBe("Aprender Clean Architecture");
  });
});
```

---

# 🟢 Paso 4: Test para `ToggleTask`

Creamos también un test para ver si cambia el estado de la tarea.

```ts
// src/__tests__/ToggleTask.test.ts
import { InMemoryTaskRepository } from "../infrastructure/repositories/InMemoryTaskRepository";
import { Task } from "../domain/entities/Task";

describe("ToggleTask Use Case", () => {
  it("debería cambiar el estado de una tarea", async () => {
    const repo = new InMemoryTaskRepository();

    // creamos tarea inicial
    const task = new Task("1", "Probar toggle", false);
    await repo.create(task);

    // alternamos
    const toggled = await repo.toggle("1");

    expect(toggled).not.toBeNull();
    expect(toggled?.completed).toBe(true);

    // alternamos otra vez
    const toggledAgain = await repo.toggle("1");
    expect(toggledAgain?.completed).toBe(false);
  });

  it("debería devolver null si la tarea no existe", async () => {
    const repo = new InMemoryTaskRepository();
    const result = await repo.toggle("999");
    expect(result).toBeNull();
  });
});
```

---

# 🟢 Paso 5: Ejecutar los tests

```bash
npm test
```

Si todo está bien, deberías ver ✅ tests pasando.

---

👉 Con esto ya estás probando tus **casos de uso y repositorios en aislamiento**.
El siguiente paso podría ser:

1. Agregar **validaciones** (ej: no permitir tareas sin título).
2. Probar esos casos en los tests.


¡Buenísimo! 🚀 Ahora vamos a meterle **validaciones de negocio** a nuestro caso de uso `CreateTask` y después lo probamos con tests.

---

# 🟢 Paso 1: Validación en `CreateTask`

Actualmente cualquiera puede crear una tarea con título vacío o muy corto.
Vamos a evitarlo:

```ts
// src/application/use-cases/CreateTask.ts
import { Task } from "../../domain/entities/Task";
import { ITaskRepository } from "../../domain/repositories/ITaskRepository";
import { v4 as uuidv4 } from "uuid";

export class CreateTask {
  constructor(private taskRepo: ITaskRepository) {}

  async execute(title: string): Promise<Task> {
    if (!title || title.trim().length < 3) {
      throw new Error("El título debe tener al menos 3 caracteres");
    }

    const task = new Task(uuidv4(), title.trim());
    return await this.taskRepo.create(task);
  }
}
```

📌 Ahora, si alguien intenta crear una tarea inválida, el caso de uso lanza un **Error**.
En Clean Architecture esto es correcto porque las reglas de negocio están en la capa de **Application (Use Case)**.

---

# 🟢 Paso 2: Testear errores en `CreateTask`

Vamos a escribir un test que verifique que se lanza un error si el título es inválido.

```ts
// src/__tests__/CreateTask.test.ts
import { CreateTask } from "../application/use-cases/CreateTask";
import { InMemoryTaskRepository } from "../infrastructure/repositories/InMemoryTaskRepository";

describe("CreateTask Use Case", () => {
  it("debería crear una tarea con un id y completed=false", async () => {
    const repo = new InMemoryTaskRepository();
    const createTask = new CreateTask(repo);

    const task = await createTask.execute("Aprender Clean Architecture");

    expect(task).toHaveProperty("id");
    expect(task.title).toBe("Aprender Clean Architecture");
    expect(task.completed).toBe(false);

    const allTasks = await repo.findAll();
    expect(allTasks.length).toBe(1);
    expect(allTasks[0].title).toBe("Aprender Clean Architecture");
  });

  it("debería lanzar un error si el título es vacío", async () => {
    const repo = new InMemoryTaskRepository();
    const createTask = new CreateTask(repo);

    await expect(createTask.execute("")).rejects.toThrow(
      "El título debe tener al menos 3 caracteres"
    );
  });

  it("debería lanzar un error si el título es muy corto", async () => {
    const repo = new InMemoryTaskRepository();
    const createTask = new CreateTask(repo);

    await expect(createTask.execute("Hi")).rejects.toThrow(
      "El título debe tener al menos 3 caracteres"
    );
  });
});
```

---

# 🟢 Paso 3: Correr los tests

```bash
npm test
```

✅ Deberías ver que ahora pasan tanto los casos exitosos como los de error.

---
¡Excelente! 🙌 ahora vamos a darle **persistencia con JSON** a nuestras tareas, así no se pierden al reiniciar el servidor.
Esto lo hacemos en la capa de **Infrastructure**, creando un repositorio que guarde y lea datos de un archivo.

---

# 🟢 Paso 1: Crear `JsonTaskRepository`

```ts
// src/infrastructure/repositories/JsonTaskRepository.ts
import { promises as fs } from "fs";
import { Task } from "../../domain/entities/Task";
import { ITaskRepository } from "../../domain/repositories/ITaskRepository";

const FILE_PATH = "tasks.json";

export class JsonTaskRepository implements ITaskRepository {
  private async readFile(): Promise<Task[]> {
    try {
      const data = await fs.readFile(FILE_PATH, "utf-8");
      return JSON.parse(data) as Task[];
    } catch (err: any) {
      if (err.code === "ENOENT") {
        // Si el archivo no existe, devolvemos lista vacía
        return [];
      }
      throw err;
    }
  }

  private async writeFile(tasks: Task[]): Promise<void> {
    await fs.writeFile(FILE_PATH, JSON.stringify(tasks, null, 2));
  }

  async create(task: Task): Promise<Task> {
    const tasks = await this.readFile();
    tasks.push(task);
    await this.writeFile(tasks);
    return task;
  }

  async findAll(): Promise<Task[]> {
    return this.readFile();
  }

  async toggle(id: string): Promise<Task | null> {
    const tasks = await this.readFile();
    const task = tasks.find((t) => t.id === id);
    if (!task) return null;

    task.completed = !task.completed;
    await this.writeFile(tasks);
    return task;
  }
}
```

---

# 🟢 Paso 2: Cambiar el Controller para usar este repositorio

Antes estábamos usando `InMemoryTaskRepository`.
Ahora lo cambiamos por `JsonTaskRepository` para tener persistencia real.

```ts
// src/interface/controllers/TaskController.ts
import { Request, Response } from "express";
import { CreateTask } from "../../application/use-cases/CreateTask";
import { JsonTaskRepository } from "../../infrastructure/repositories/JsonTaskRepository";

const repo = new JsonTaskRepository();  // ⬅️ ahora usamos JSON
const createTask = new CreateTask(repo);

export class TaskController {
  static async create(req: Request, res: Response) {
    try {
      const { title } = req.body;
      const task = await createTask.execute(title);
      res.json(task);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async list(req: Request, res: Response) {
    const tasks = await repo.findAll();
    res.json(tasks);
  }

  static async toggle(req: Request, res: Response) {
    const { id } = req.params;
    const task = await repo.toggle(id);
    if (!task) return res.status(404).json({ error: "Task not found" });
    res.json(task);
  }
}
```

---

# 🟢 Paso 3: Probar

1. Inicia el servidor:

   ```bash
   npx ts-node-dev src/server.ts
   ```

2. Usá Postman/curl:

   ```bash
   # Crear tarea
   POST http://localhost:3000/tasks
   { "title": "Aprender Clean Architecture" }

   # Listar
   GET http://localhost:3000/tasks

   # Toggle
   PATCH http://localhost:3000/tasks/{id}/toggle
   ```

3. Fijate que se crea un archivo `tasks.json` en la raíz del proyecto, con algo así:

   ```json
   [
     {
       "id": "a1b2c3d4",
       "title": "Aprender Clean Architecture",
       "completed": false
     }
   ]
   ```

---

# 🟢 Paso 4: Ventajas

* Ahora tu aplicación tiene **persistencia simple**.
* En Clean Architecture podés cambiar fácilmente el repositorio (`InMemory`, `Json`, `Mongo`, etc.) sin tocar los casos de uso.

---


Vamos a crear un sistema básico de **DomainError** para centralizar los mensajes y tipos de error.

---

# 🟢 Paso 1: Crear una clase base de error

```ts
// src/domain/errors/DomainError.ts
export class DomainError extends Error {
  constructor(message: string, public statusCode: number = 400) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}
```

📌 Con esto tenemos un **error base** que incluye un `statusCode` para que el controller sepa qué devolver al cliente.

---

# 🟢 Paso 2: Crear errores específicos

Ejemplo: error de validación y error de entidad no encontrada.

```ts
// src/domain/errors/ValidationError.ts
import { DomainError } from "./DomainError";

export class ValidationError extends DomainError {
  constructor(message: string) {
    super(message, 400); // Bad Request
  }
}

// src/domain/errors/NotFoundError.ts
import { DomainError } from "./DomainError";

export class NotFoundError extends DomainError {
  constructor(message: string) {
    super(message, 404); // Not Found
  }
}
```

---

# 🟢 Paso 3: Usarlos en los casos de uso

Ejemplo en `CreateTask` y `JsonTaskRepository`:

```ts
// src/application/use-cases/CreateTask.ts
import { Task } from "../../domain/entities/Task";
import { ITaskRepository } from "../../domain/repositories/ITaskRepository";
import { v4 as uuidv4 } from "uuid";
import { ValidationError } from "../../domain/errors/ValidationError";

export class CreateTask {
  constructor(private taskRepo: ITaskRepository) {}

  async execute(title: string): Promise<Task> {
    if (!title || title.trim().length < 3) {
      throw new ValidationError("El título debe tener al menos 3 caracteres");
    }

    const task = new Task(uuidv4(), title.trim());
    return await this.taskRepo.create(task);
  }
}
```

---

# 🟢 Paso 4: Usarlos en el repositorio (cuando no se encuentra algo)

```ts
// src/infrastructure/repositories/JsonTaskRepository.ts
import { promises as fs } from "fs";
import { Task } from "../../domain/entities/Task";
import { ITaskRepository } from "../../domain/repositories/ITaskRepository";
import { NotFoundError } from "../../domain/errors/NotFoundError";

const FILE_PATH = "tasks.json";

export class JsonTaskRepository implements ITaskRepository {
  private async readFile(): Promise<Task[]> {
    try {
      const data = await fs.readFile(FILE_PATH, "utf-8");
      return JSON.parse(data) as Task[];
    } catch (err: any) {
      if (err.code === "ENOENT") {
        return [];
      }
      throw err;
    }
  }

  private async writeFile(tasks: Task[]): Promise<void> {
    await fs.writeFile(FILE_PATH, JSON.stringify(tasks, null, 2));
  }

  async create(task: Task): Promise<Task> {
    const tasks = await this.readFile();
    tasks.push(task);
    await this.writeFile(tasks);
    return task;
  }

  async findAll(): Promise<Task[]> {
    return this.readFile();
  }

  async toggle(id: string): Promise<Task> {
    const tasks = await this.readFile();
    const task = tasks.find((t) => t.id === id);
    if (!task) throw new NotFoundError("Task not found");

    task.completed = !task.completed;
    await this.writeFile(tasks);
    return task;
  }
}
```

---

# 🟢 Paso 5: Middleware de manejo de errores

En vez de atrapar errores uno por uno en cada controller, creamos un **middleware global** de Express.

```ts
// src/interface/middlewares/errorHandler.ts
import { Request, Response, NextFunction } from "express";
import { DomainError } from "../../domain/errors/DomainError";

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (err instanceof DomainError) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  console.error("Unexpected error:", err);
  res.status(500).json({ error: "Internal Server Error" });
}
```

---

# 🟢 Paso 6: Usarlo en `server.ts`

```ts
// src/server.ts
import express from "express";
import { TaskController } from "./interface/controllers/TaskController";
import { errorHandler } from "./interface/middlewares/errorHandler";

const app = express();
app.use(express.json());

app.post("/tasks", TaskController.create);
app.get("/tasks", TaskController.list);
app.patch("/tasks/:id/toggle", TaskController.toggle);

// Middleware de errores al final
app.use(errorHandler);

app.listen(3000, () => {
  console.log("🚀 Server running on http://localhost:3000");
});
```

---

# 🟢 Resultado

Ahora:

* Si intentás crear una tarea con título vacío → **400 Bad Request** con `"El título debe tener al menos 3 caracteres"`.
* Si intentás hacer toggle de una tarea inexistente → **404 Not Found** con `"Task not found"`.
* Si ocurre algo inesperado → **500 Internal Server Error**.

---

Hacemos un **repaso conceptual** para que quede claro **por qué separamos en capas en Clean Architecture** y qué va en cada una.

---

# 🏛️ Clean Architecture (con Node + TS)

La idea principal es **independencia**:
👉 Las reglas de negocio no dependen de frameworks, bases de datos ni de Express.
👉 Todo lo externo se puede cambiar (ej: Express → Fastify, JSON → Mongo, etc.) sin tocar el **core**.

---

## 🔹 1. **Domain (Entidad pura del negocio)**

📌 Contiene **qué es tu sistema**, no **cómo funciona**.

* **Entities** → objetos con atributos y, a veces, lógica muy básica.
* **Value Objects** (en sistemas más grandes) → tipos con reglas propias (ej: Email, Password, Money).
* **Interfaces (Ports)** → contratos que definen cómo se interactúa con el dominio (ej: `ITaskRepository`).

Ejemplo:

```ts
// Entidad
export class Task {
  constructor(
    public id: string,
    public title: string,
    public completed: boolean = false
  ) {}
}

// Contrato de repositorio (puerto)
export interface ITaskRepository {
  create(task: Task): Promise<Task>;
  findAll(): Promise<Task[]>;
  toggle(id: string): Promise<Task | null>;
}
```

💡 **Claves:**

* No sabe nada de Express, DB, JSON, etc.
* Es la capa más pura, puede ser usada en cualquier aplicación.

---

## 🔹 2. **Application (Casos de uso)**

📌 Contiene la **lógica de negocio** (qué se puede hacer con las entidades).
Aquí escribimos los **Use Cases**.

Ejemplo:

```ts
import { Task } from "../../domain/entities/Task";
import { ITaskRepository } from "../../domain/repositories/ITaskRepository";
import { v4 as uuidv4 } from "uuid";

export class CreateTask {
  constructor(private taskRepo: ITaskRepository) {}

  async execute(title: string): Promise<Task> {
    if (!title || title.trim().length < 3) {
      throw new Error("El título debe tener al menos 3 caracteres");
    }

    const task = new Task(uuidv4(), title.trim());
    return await this.taskRepo.create(task);
  }
}
```

💡 **Claves:**

* Define **qué pasa** cuando alguien “crea una tarea”.
* Llama al repositorio por medio de la **interfaz del dominio**.
* No le importa si los datos se guardan en memoria, JSON, Mongo, MySQL…

---

## 🔹 3. **Infrastructure (Adaptadores de salida)**

📌 Implementa los detalles técnicos:

* Cómo se guardan los datos (DB, archivo JSON, memoria).
* Llamadas a APIs externas.

Ejemplo: repositorio con JSON

```ts
import { promises as fs } from "fs";
import { Task } from "../../domain/entities/Task";
import { ITaskRepository } from "../../domain/repositories/ITaskRepository";

export class JsonTaskRepository implements ITaskRepository {
  private FILE = "tasks.json";

  private async readFile(): Promise<Task[]> {
    try {
      const data = await fs.readFile(this.FILE, "utf-8");
      return JSON.parse(data) as Task[];
    } catch (err: any) {
      if (err.code === "ENOENT") return [];
      throw err;
    }
  }

  private async writeFile(tasks: Task[]): Promise<void> {
    await fs.writeFile(this.FILE, JSON.stringify(tasks, null, 2));
  }

  async create(task: Task): Promise<Task> {
    const tasks = await this.readFile();
    tasks.push(task);
    await this.writeFile(tasks);
    return task;
  }

  async findAll(): Promise<Task[]> {
    return this.readFile();
  }

  async toggle(id: string): Promise<Task | null> {
    const tasks = await this.readFile();
    const task = tasks.find((t) => t.id === id);
    if (!task) return null;
    task.completed = !task.completed;
    await this.writeFile(tasks);
    return task;
  }
}
```

💡 **Claves:**

* Implementa los **puertos** definidos en el dominio (`ITaskRepository`).
* Cambiar JSON por Mongo no rompe el caso de uso.

---

## 🔹 4. **Interface / Delivery (Adaptadores de entrada)**

📌 Maneja la entrada y salida (API, CLI, UI).
Aquí usamos **Express** para exponer los casos de uso como endpoints REST.

Ejemplo:

```ts
import { Request, Response } from "express";
import { CreateTask } from "../../application/use-cases/CreateTask";
import { JsonTaskRepository } from "../../infrastructure/repositories/JsonTaskRepository";

const repo = new JsonTaskRepository();
const createTask = new CreateTask(repo);

export class TaskController {
  static async create(req: Request, res: Response) {
    try {
      const { title } = req.body;
      const task = await createTask.execute(title);
      res.json(task);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async list(req: Request, res: Response) {
    const tasks = await repo.findAll();
    res.json(tasks);
  }
}
```

💡 **Claves:**

* Express vive en **interface**, no en application.
* El controller no tiene lógica de negocio: solo llama a los casos de uso.

---

# 🟢 Analogía rápida (para fijarlo en la cabeza)

* **Domain:** el **manual de reglas** del juego (qué es una tarea y cómo se ve).
* **Application:** el **árbitro** que aplica las reglas (qué pasa cuando creás o modificás algo).
* **Infrastructure:** el **campo de juego** (dónde guardamos y leemos los datos).
* **Interface:** la **cancha donde juegan los usuarios** (API REST, CLI, frontend).

---

👉 En resumen:

* **Domain:** lo que nunca cambia.
* **Application:** qué puede hacer tu sistema.
* **Infrastructure:** cómo lo hace.
* **Interface:** cómo el mundo externo interactúa con tu sistema.

