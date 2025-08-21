import { NextFunction, Request, Response } from "express";
import { DomainError } from "../../domain/errors/domain-error";

export function errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
    if (err instanceof DomainError) {
        return res.status(err.statusCode).json({ ok: false, error: err.message });

    }
    console.log("Unexpected error", err);
    res.status(500).json({ error: "Internal server error" })
}