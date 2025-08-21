export class DomainError extends Error {
    constructor(message: string, public statusCode: number = 400) {
        super(message);
        this.name = this.constructor.name;
        Error.captureStackTrace(this, this.constructor)
    }
}

//📌 Con esto tenemos un error base que incluye un statusCode para que el controller sepa qué devolver al cliente.