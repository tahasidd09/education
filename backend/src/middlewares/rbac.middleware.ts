import type { NextFunction, Request, Response } from "express";
import type { Role } from "@prisma/client";
import { fail } from "@/utils/response";

/**
 * Route-level RBAC guard. Usage: router.get("/x", requireAuth, requireTenant, requireRole("SCHOOL_ADMIN", "TEACHER"), handler)
 */
export function requireRole(...allowed: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.auth) {
      return fail(res, 401, "Authentication required");
    }
    if (!allowed.includes(req.auth.role)) {
      return fail(res, 403, `This action requires one of: ${allowed.join(", ")}`);
    }
    return next();
  };
}
