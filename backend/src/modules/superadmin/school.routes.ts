import { Router } from "express";
import { requireAuth } from "@/middlewares/auth.middleware";
import { requireSuperAdmin } from "@/middlewares/tenant.middleware";
import { validate } from "@/middlewares/validate.middleware";
import { createSchoolSchema, updateSchoolSchema, schoolStatusSchema } from "./school.validators";
import {
  createSchoolHandler,
  listSchoolsHandler,
  getSchoolHandler,
  updateSchoolHandler,
  setSchoolStatusHandler,
  deleteSchoolHandler,
} from "./school.controller";

const router = Router();

// Every route here is platform-level: authenticated AND Super Admin only.
router.use(requireAuth, requireSuperAdmin);

router.post("/", validate(createSchoolSchema), createSchoolHandler);
router.get("/", listSchoolsHandler);
router.get("/:id", getSchoolHandler);
router.patch("/:id", validate(updateSchoolSchema), updateSchoolHandler);
router.patch("/:id/status", validate(schoolStatusSchema), setSchoolStatusHandler);
router.delete("/:id", deleteSchoolHandler);

export default router;
