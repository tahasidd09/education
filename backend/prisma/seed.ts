import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Note: schoolId is null for SUPER_ADMIN, and Postgres treats NULL as distinct
  // in composite unique indexes, so we look the account up manually rather than
  // relying on the (schoolId, username) unique constraint via upsert.
  const superAdminPasswordHash = await bcrypt.hash("demo123", 12);
  const existingSuperAdmin = await prisma.user.findFirst({
    where: { role: "SUPER_ADMIN", username: "superadmin@system.com" },
  });
  if (!existingSuperAdmin) {
    await prisma.user.create({
      data: {
        schoolId: null,
        role: "SUPER_ADMIN",
        fullName: "Platform Super Admin",
        email: "superadmin@system.com",
        username: "superadmin@system.com",
        passwordHash: superAdminPasswordHash,
      },
    });
  }
  console.log("✅ Super Admin ready — superadmin@system.com / demo123");

  const demoSchool = await prisma.school.upsert({
    where: { subdomain: "demo123" },
    update: {},
    create: {
      name: "Demo Public School",
      subdomain: "demo123",
      email: "info@demoschool.test",
      plan: "STANDARD",
      status: "ACTIVE",
      planExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    },
  });

  const demoAdminPasswordHash = await bcrypt.hash("demo123", 12);
  await prisma.user.upsert({
    where: { schoolId_username: { schoolId: demoSchool.id, username: "demo123" } },
    update: {},
    create: {
      schoolId: demoSchool.id,
      role: "SCHOOL_ADMIN",
      fullName: "Demo School Admin",
      username: "demo123",
      passwordHash: demoAdminPasswordHash,
    },
  });
  console.log(`✅ Demo school ready — subdomain "demo123", login demo123 / demo123`);

  const session = await prisma.academicSession.upsert({
    where: { schoolId_label: { schoolId: demoSchool.id, label: "2026-2027" } },
    update: {},
    create: {
      schoolId: demoSchool.id,
      label: "2026-2027",
      startDate: new Date("2026-08-01"),
      endDate: new Date("2027-06-30"),
      isActive: true,
    },
  });

  const klass = await prisma.class.upsert({
    where: { schoolId_name: { schoolId: demoSchool.id, name: "Class 1" } },
    update: {},
    create: { schoolId: demoSchool.id, name: "Class 1", level: "BEGINNER", order: 1 },
  });

  await prisma.section.upsert({
    where: { classId_name: { classId: klass.id, name: "A" } },
    update: {},
    create: { schoolId: demoSchool.id, classId: klass.id, name: "A" },
  });

  console.log(`✅ Seeded academic session "${session.label}", Class 1 - Section A`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
