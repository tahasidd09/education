import type { Request, Response, NextFunction } from "express";
import * as studentService from "./student.service";
import { ok, paginated } from "@/utils/response";

export async function createStudentHandler(req: Request, res: Response, next: NextFunction) {
  try {
    // req.tenantId is guaranteed set by requireTenant middleware before this runs.
    const student = await studentService.createStudent(req.tenantId as string, req.body);
    return ok(res, student, 201);
  } catch (err) {
    return next(err);
  }
}

export async function listStudentsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 20;
    const status = req.query.status as any;
    const search = req.query.search as string | undefined;

    const { items, total } = await studentService.listStudents(req.tenantId as string, {
      page,
      pageSize,
      status,
      search,
    });
    return paginated(res, items, { page, pageSize, total });
  } catch (err) {
    return next(err);
  }
}

export async function getStudentHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const student = await studentService.getStudentById(req.tenantId as string, req.params.id as string);
    return ok(res, student);
  } catch (err) {
    return next(err);
  }
}
