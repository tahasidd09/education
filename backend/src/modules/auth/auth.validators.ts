import { z } from "zod";

export const loginSchema = z.object({
  body: z.object({
    schoolSubdomain: z.string().min(1).optional(),
    username: z.string().min(1, "Username is required"),
    password: z.string().min(1, "Password is required"),
  }),
});

export const refreshSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1, "refreshToken is required"),
  }),
});
