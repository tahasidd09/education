import type { Response } from "express";

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function ok<T>(res: Response, data: T, statusCode = 200) {
  return res.status(statusCode).json({ success: true, data });
}

export function paginated<T>(
  res: Response,
  items: T[],
  meta: { page: number; pageSize: number; total: number },
) {
  return res.status(200).json({
    success: true,
    data: items,
    meta: {
      ...meta,
      totalPages: Math.max(1, Math.ceil(meta.total / meta.pageSize)),
    },
  });
}

export function fail(res: Response, statusCode: number, message: string, details?: unknown) {
  return res.status(statusCode).json({ success: false, error: { message, details } });
}
