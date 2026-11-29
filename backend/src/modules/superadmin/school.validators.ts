import { z } from "zod";

export const createSchoolSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    subdomain: z
      .string()
      .min(2)
      .regex(/^[a-z0-9-]+$/, "Subdomain may only contain lowercase letters, numbers, and hyphens"),
    phone: z.string().optional(),
    email: z.string().email().optional(),
    address: z.string().optional(),
    plan: z.enum(["TRIAL", "BASIC", "STANDARD", "PREMIUM"]).default("TRIAL"),
    adminUsername: z.string().min(3),
    adminPassword: z.string().min(8, "Admin password must be at least 8 characters"),
    adminFullName: z.string().min(2),
  }),
});

export const updateSchoolSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    phone: z.string().optional(),
    email: z.string().email().optional(),
    address: z.string().optional(),
    plan: z.enum(["TRIAL", "BASIC", "STANDARD", "PREMIUM"]).optional(),
    planExpiry: z.coerce.date().optional(),
  }),
});

export const schoolStatusSchema = z.object({
  body: z.object({
    status: z.enum(["ACTIVE", "SUSPENDED", "EXPIRED", "PENDING"]),
  }),
});
