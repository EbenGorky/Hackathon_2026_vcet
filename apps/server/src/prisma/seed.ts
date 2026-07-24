import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  const password = await bcrypt.hash("admin123", 10);
  const teacherPassword = await bcrypt.hash("teacher123", 10);
  const studentPassword = await bcrypt.hash("student123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@usap.com" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@usap.com",
      passwordHash: password,
      role: "ADMIN",
    },
  });

  const teacher = await prisma.user.upsert({
    where: { email: "teacher@usap.com" },
    update: {},
    create: {
      name: "John Teacher",
      email: "teacher@usap.com",
      passwordHash: teacherPassword,
      role: "TEACHER",
    },
  });

  const student1 = await prisma.user.upsert({
    where: { email: "student1@usap.com" },
    update: {},
    create: {
      name: "Alice Student",
      email: "student1@usap.com",
      passwordHash: studentPassword,
      role: "STUDENT",
    },
  });

  const student2 = await prisma.user.upsert({
    where: { email: "student2@usap.com" },
    update: {},
    create: {
      name: "Bob Student",
      email: "student2@usap.com",
      passwordHash: studentPassword,
      role: "STUDENT",
    },
  });

  await prisma.profile.createMany({
    data: [
      { userId: student1.id, rollNumber: "STU001", department: "Computer Science", year: 2, phone: "555-0101" },
      { userId: student2.id, rollNumber: "STU002", department: "Computer Science", year: 1, phone: "555-0102" },
    ],
    skipDuplicates: true,
  });

  const csClass = await prisma.class.upsert({
    where: { joinCode: "ABC123" },
    update: {},
    create: {
      name: "Introduction to Computer Science",
      subject: "CS101",
      teacherId: teacher.id,
      joinCode: "ABC123",
    },
  });

  await prisma.enrollment.createMany({
    data: [
      { classId: csClass.id, studentId: student1.id },
      { classId: csClass.id, studentId: student2.id },
    ],
    skipDuplicates: true,
  });

  const rootFolder = await prisma.folder.create({
    data: {
      ownerId: student1.id,
      name: "Documents",
      subjectTag: "general",
    },
  });

  await prisma.file.create({
    data: {
      ownerId: student1.id,
      name: "welcome.txt",
      mimeType: "text/plain",
      size: 42,
      storageKey: "welcome.txt",
      folderId: rootFolder.id,
      tags: "general,welcome",
    },
  });

  for (const u of [admin, teacher, student1, student2]) {
    const existingFolders = await prisma.folder.findMany({
      where: { ownerId: u.id, name: { in: ["Public", "Personal"] } },
    });
    const existingNames = existingFolders.map((f) => f.name);

    const foldersToCreate: { ownerId: string; name: string; visibility: string }[] = [];
    if (!existingNames.includes("Public")) {
      foldersToCreate.push({ ownerId: u.id, name: "Public", visibility: "public" });
    }
    if (!existingNames.includes("Personal")) {
      foldersToCreate.push({ ownerId: u.id, name: "Personal", visibility: "private" });
    }
    if (foldersToCreate.length > 0) {
      await prisma.folder.createMany({ data: foldersToCreate });
    }
  }

  console.log("Seed completed:");
  console.log(`  Admin:    ${admin.email} / admin123`);
  console.log(`  Teacher:  ${teacher.email} / teacher123`);
  console.log(`  Student1: ${student1.email} / student123`);
  console.log(`  Student2: ${student2.email} / student123`);
  console.log(`  Class:    ${csClass.name} (join code: ${csClass.joinCode})`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
