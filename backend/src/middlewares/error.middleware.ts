import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";
import { ApiError, fail } from "@/utils/response";
import { env } from "@/config/env";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ApiError) {
    return fail(res, err.statusCode, err.message, err.details);
  }

  if (err instanceof ZodError) {
    return fail(res, 422, "Validation failed", err.flatten());
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      return fail(res, 409, "A record with this value already exists", { fields: err.meta?.target });
    }
    if (err.code === "P2025") {
      return fail(res, 404, "Record not found");
    }
  }

  console.error("Unhandled error:", err);
  return fail(
    res,
    500,
    "Internal server error",
    env.NODE_ENV === "development" ? String(err) : undefined,
  );
}

export function notFoundHandler(req: Request, res: Response) {
  return fail(res, 404, `Route not found: ${req.method} ${req.originalUrl}`);
}
