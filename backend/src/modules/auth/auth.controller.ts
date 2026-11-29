import type { Request, Response, NextFunction } from "express";
import * as authService from "./auth.service";
import { ok } from "@/utils/response";

export async function loginHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authService.login(req.body);
    return ok(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function refreshHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const tokens = await authService.refresh(req.body.refreshToken);
    return ok(res, tokens);
  } catch (err) {
    return next(err);
  }
}

export async function logoutHandler(req: Request, res: Response, next: NextFunction) {
  try {
    await authService.logout(req.body.refreshToken);
    return ok(res, { message: "Logged out" });
  } catch (err) {
    return next(err);
  }
}
