import { Router } from "express";
import rateLimit from "express-rate-limit";
import { loginHandler, refreshHandler, logoutHandler } from "./auth.controller";
import { validate } from "@/middlewares/validate.middleware";
import { loginSchema, refreshSchema } from "./auth.validators";

const router = Router();

// Brute-force protection: tighter limit specifically on the login endpoint.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: { message: "Too many login attempts. Try again later." } },
});

router.post("/login", loginLimiter, validate(loginSchema), loginHandler);
router.post("/refresh", validate(refreshSchema), refreshHandler);
router.post("/logout", validate(refreshSchema), logoutHandler);

export default router;
