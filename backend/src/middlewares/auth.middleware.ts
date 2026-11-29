import type { NextFunction, Request, Response } from "express";
import { verifyAccessToken } from "@/utils/jwt";
import { fail } from "@/utils/response";
import type { Role } from "@prisma/client";

export interface AuthContext {
  userId: string;
  schoolId: string | null;
  role: Role;
}

// Augment Express's Request type with our auth context, set after verification.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      auth?: AuthContext;
    }
  }
}

/**
 * Verifies the Bearer access token and attaches { userId, schoolId, role } to req.auth.
 * This is the single source of truth for "who is making this request" — every
 * downstream tenant/RBAC check reads from req.auth, never from client-supplied
 * body/query params, which prevents tenant spoofing via forged input.
 */
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;

  if (!header?.startsWith("Bearer ")) {
    return fail(res, 401, "Missing or malformed Authorization header");
  }

  const token = header.slice("Bearer ".length);

  try {
    const payload = verifyAccessToken(token);
    req.auth = {
      userId: payload.userId,
      schoolId: payload.schoolId,
      role: payload.role,
    };
    return next();
  } catch {
    return fail(res, 401, "Invalid or expired access token");
  }
}
