import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { env } from "@/config/env";
import { errorHandler, notFoundHandler } from "@/middlewares/error.middleware";
import authRoutes from "@/modules/auth/auth.routes";
import schoolRoutes from "@/modules/superadmin/school.routes";
import studentRoutes from "@/modules/school/student.routes";

export function createApp() {
  const app = express();

  // Trust the reverse proxy (Nginx) for correct client IPs behind Docker/VPS.
  app.set("trust proxy", 1);

  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_URL,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(morgan(env.NODE_ENV === "development" ? "dev" : "combined"));

  // Baseline global rate limit; auth routes layer a stricter limit on top.
  app.use(
    rateLimit({
      windowMs: env.RATE_LIMIT_WINDOW_MS,
      limit: env.RATE_LIMIT_MAX,
      standardHeaders: true,
      legacyHeaders: false,
    }),
  );

  app.get("/api/v1/health", (_req, res) => {
    res.json({ success: true, data: { status: "ok", timestamp: new Date().toISOString() } });
  });

  // --- API v1 routes ---
  app.use("/api/v1/auth", authRoutes);
  app.use("/api/v1/superadmin/schools", schoolRoutes);
  app.use("/api/v1/school/students", studentRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
