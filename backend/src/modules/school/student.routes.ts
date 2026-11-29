import { Router } from "express";
import { requireAuth } from "@/middlewares/auth.middleware";
import { requireTenant } from "@/middlewares/tenant.middleware";
import { requireRole } from "@/middlewares/rbac.middleware";
import { validate } from "@/middlewares/validate.middleware";
import { createStudentSchema, listStudentsQuerySchema } from "./student.validators";
import { createStudentHandler, listStudentsHandler, getStudentHandler } from "./student.controller";

const router = Router();

// Standard tenant-scoped route chain: authenticate -> resolve/verify tenant -> check role.
router.use(requireAuth, requireTenant);

router.post("/", requireRole("SCHOOL_ADMIN"), validate(createStudentSchema), createStudentHandler);
router.get(
  "/",
  requireRole("SCHOOL_ADMIN", "TEACHER"),
  validate(listStudentsQuerySchema),
  listStudentsHandler,
);
router.get("/:id", requireRole("SCHOOL_ADMIN", "TEACHER", "PARENT"), getStudentHandler);

export default router;
