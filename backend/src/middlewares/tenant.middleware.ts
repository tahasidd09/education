import type { NextFunction, Request, Response } from "express";
import { fail } from "@/utils/response";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      tenantId?: string;
    }
  }
}

/**
 * Tenant resolver / guard.
 *
 * MUST run after `requireAuth`. It derives the tenant strictly from the
 * verified JWT payload (req.auth.schoolId) — never from a client-supplied
 * body field, query param, or header — so a compromised or malicious client
 * cannot spoof another school's tenantId.
 *
 * SUPER_ADMIN requests have no schoolId (they operate above tenant scope) and
 * must use dedicated super-admin routes instead of tenant-scoped ones.
 *
 * Every service/repository call downstream MUST filter by req.tenantId.
 */
export function requireTenant(req: Request, res: Response, next: NextFunction) {
  if (!req.auth) {
    return fail(res, 401, "Authentication required before tenant resolution");
  }

  if (req.auth.role === "SUPER_ADMIN") {
    return fail(res, 403, "Super Admin must use platform-level routes, not tenant-scoped routes");
  }

  if (!req.auth.schoolId) {
    return fail(res, 403, "No tenant associated with this account");
  }

  req.tenantId = req.auth.schoolId;
  return next();
}

/**
 * Guard restricted to platform-level (Super Admin) routes.
 */
export function requireSuperAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.auth) {
    return fail(res, 401, "Authentication required");
  }
  if (req.auth.role !== "SUPER_ADMIN") {
    return fail(res, 403, "Super Admin access required");
  }
  return next();
}
