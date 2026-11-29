import { prisma } from "@/config/prisma";
import { ApiError } from "@/utils/response";
import type { Prisma, StudentStatus } from "@prisma/client";

interface CreateStudentInput {
  fullName: string;
  fatherName: string;
  cnicOrBForm?: string;
  gender: string;
  dateOfBirth: Date;
  address?: string;
  phone?: string;
  rollNumber: string;
  monthlyFee: number;
  sectionId: string;
  sessionId: string;
}

// tenantId is always the FIRST parameter and always comes from req.tenantId
// (set by the tenant middleware from the verified JWT) — never from the client body.
export async function createStudent(tenantId: string, input: CreateStudentInput) {
  // Verify the section actually belongs to this tenant before allowing enrollment —
  // otherwise a malicious payload could enroll a student into another school's section.
  const section = await prisma.section.findFirst({
    where: { id: input.sectionId, schoolId: tenantId },
  });
  if (!section) throw new ApiError(404, "Section not found in this school");

  const session = await prisma.academicSession.findFirst({
    where: { id: input.sessionId, schoolId: tenantId },
  });
  if (!session) throw new ApiError(404, "Academic session not found in this school");

  const existingRoll = await prisma.student.findFirst({
    where: { schoolId: tenantId, rollNumber: input.rollNumber },
  });
  if (existingRoll) throw new ApiError(409, "Roll number already in use at this school");

  return prisma.$transaction(async (tx) => {
    const student = await tx.student.create({
      data: {
        schoolId: tenantId,
        fullName: input.fullName,
        fatherName: input.fatherName,
        cnicOrBForm: input.cnicOrBForm,
        gender: input.gender,
        dateOfBirth: input.dateOfBirth,
        address: input.address,
        phone: input.phone,
        rollNumber: input.rollNumber,
        monthlyFee: input.monthlyFee,
      },
    });

    await tx.enrollment.create({
      data: {
        studentId: student.id,
        sectionId: input.sectionId,
        sessionId: input.sessionId,
      },
    });

    return student;
  });
}

export async function listStudents(
  tenantId: string,
  params: { page: number; pageSize: number; status?: StudentStatus; search?: string },
) {
  const where: Prisma.StudentWhereInput = {
    schoolId: tenantId, // <-- mandatory tenant filter on every query
    ...(params.status ? { status: params.status } : {}),
    ...(params.search
      ? {
          OR: [
            { fullName: { contains: params.search, mode: "insensitive" } },
            { rollNumber: { contains: params.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.student.findMany({
      where,
      skip: (params.page - 1) * params.pageSize,
      take: params.pageSize,
      orderBy: { createdAt: "desc" },
    }),
    prisma.student.count({ where }),
  ]);

  return { items, total };
}

export async function getStudentById(tenantId: string, id: string) {
  const student = await prisma.student.findFirst({ where: { id, schoolId: tenantId } });
  if (!student) throw new ApiError(404, "Student not found");
  return student;
}
