import { prisma } from "@/config/prisma";
import { hashPassword } from "@/utils/password";
import { ApiError } from "@/utils/response";
import type { Prisma, SchoolStatus, PlanTier } from "@prisma/client";

interface CreateSchoolInput {
  name: string;
  subdomain: string;
  phone?: string;
  email?: string;
  address?: string;
  plan: PlanTier;
  adminUsername: string;
  adminPassword: string;
  adminFullName: string;
}

// Creates the tenant row AND its first School Admin user atomically — a
// school without an admin (or an admin without a school) should never exist.
export async function createSchool(input: CreateSchoolInput) {
  const existing = await prisma.school.findUnique({ where: { subdomain: input.subdomain } });
  if (existing) {
    throw new ApiError(409, "This subdomain is already taken");
  }

  const passwordHash = await hashPassword(input.adminPassword);

  const school = await prisma.$transaction(async (tx) => {
    const created = await tx.school.create({
      data: {
        name: input.name,
        subdomain: input.subdomain,
        phone: input.phone,
        email: input.email,
        address: input.address,
        plan: input.plan,
        status: "PENDING",
      },
    });

    await tx.user.create({
      data: {
        schoolId: created.id,
        role: "SCHOOL_ADMIN",
        fullName: input.adminFullName,
        username: input.adminUsername,
        passwordHash,
      },
    });

    return created;
  });

  return school;
}

export async function listSchools(params: { page: number; pageSize: number; status?: SchoolStatus }) {
  const where: Prisma.SchoolWhereInput = params.status ? { status: params.status } : {};

  const [items, total] = await Promise.all([
    prisma.school.findMany({
      where,
      skip: (params.page - 1) * params.pageSize,
      take: params.pageSize,
      orderBy: { createdAt: "desc" },
    }),
    prisma.school.count({ where }),
  ]);

  return { items, total };
}

export async function getSchoolById(id: string) {
  const school = await prisma.school.findUnique({ where: { id } });
  if (!school) throw new ApiError(404, "School not found");
  return school;
}

export async function updateSchool(id: string, data: Prisma.SchoolUpdateInput) {
  await getSchoolById(id);
  return prisma.school.update({ where: { id }, data });
}

export async function setSchoolStatus(id: string, status: SchoolStatus) {
  await getSchoolById(id);
  return prisma.school.update({ where: { id }, data: { status } });
}

export async function deleteSchool(id: string) {
  await getSchoolById(id);
  // Cascades to all tenant-owned rows via onDelete: Cascade in the schema.
  await prisma.school.delete({ where: { id } });
}
