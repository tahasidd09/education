import type { Request, Response, NextFunction } from "express";
import * as schoolService from "./school.service";
import { ok, paginated } from "@/utils/response";

export async function createSchoolHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const school = await schoolService.createSchool(req.body);
    return ok(res, school, 201);
  } catch (err) {
    return next(err);
  }
}

export async function listSchoolsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 20;
    const status = req.query.status as any;

    const { items, total } = await schoolService.listSchools({ page, pageSize, status });
    return paginated(res, items, { page, pageSize, total });
  } catch (err) {
    return next(err);
  }
}

export async function getSchoolHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const school = await schoolService.getSchoolById(req.params.id as string);
    return ok(res, school);
  } catch (err) {
    return next(err);
  }
}

export async function updateSchoolHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const school = await schoolService.updateSchool(req.params.id as string, req.body);
    return ok(res, school);
  } catch (err) {
    return next(err);
  }
}

export async function setSchoolStatusHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const school = await schoolService.setSchoolStatus(req.params.id as string, req.body.status);
    return ok(res, school);
  } catch (err) {
    return next(err);
  }
}

export async function deleteSchoolHandler(req: Request, res: Response, next: NextFunction) {
  try {
    await schoolService.deleteSchool(req.params.id as string);
    return ok(res, { message: "School deleted" });
  } catch (err) {
    return next(err);
  }
}
