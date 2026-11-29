import { z } from "zod";

export const createStudentSchema = z.object({
  body: z.object({
    fullName: z.string().min(2),
    fatherName: z.string().min(2),
    cnicOrBForm: z.string().optional(),
    gender: z.enum(["MALE", "FEMALE", "OTHER"]),
    dateOfBirth: z.coerce.date(),
    address: z.string().optional(),
    phone: z.string().optional(),
    rollNumber: z.string().min(1),
    monthlyFee: z.coerce.number().nonnegative(),
    sectionId: z.string().min(1),
    sessionId: z.string().min(1),
  }),
});

export const listStudentsQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().min(1).default(1),
    pageSize: z.coerce.number().min(1).max(100).default(20),
    status: z.enum(["ACTIVE", "TRANSFERRED", "GRADUATED", "SUSPENDED", "WITHDRAWN"]).optional(),
    search: z.string().optional(),
  }),
  body: z.object({}).optional(),
});
