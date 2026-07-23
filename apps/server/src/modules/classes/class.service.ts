import { PrismaClient } from "@prisma/client";
import crypto from "crypto";
import { CreateClassInput } from "./class.types.js";

const prisma = new PrismaClient();

function generateJoinCode(): string {
  return crypto.randomBytes(3).toString("hex").toUpperCase();
}

export async function createClass(teacherId: string, input: CreateClassInput) {
  let joinCode = generateJoinCode();

  let attempts = 0;
  while (attempts < 10) {
    const existing = await prisma.class.findUnique({ where: { joinCode } });
    if (!existing) break;
    joinCode = generateJoinCode();
    attempts++;
  }

  return prisma.class.create({
    data: {
      name: input.name,
      subject: input.subject,
      teacherId,
      joinCode,
    },
    include: {
      _count: { select: { enrollments: true, assignments: true } },
    },
  });
}

export async function joinClass(studentId: string, joinCode: string) {
  const cls = await prisma.class.findUnique({ where: { joinCode } });
  if (!cls) throw new Error("Invalid join code");

  const existing = await prisma.enrollment.findUnique({
    where: { classId_studentId: { classId: cls.id, studentId } },
  });
  if (existing) throw new Error("Already enrolled in this class");

  await prisma.enrollment.create({
    data: { classId: cls.id, studentId },
  });

  return prisma.class.findUnique({
    where: { id: cls.id },
    include: {
      teacher: { select: { id: true, name: true, email: true } },
      _count: { select: { enrollments: true, assignments: true } },
    },
  });
}

export async function listClasses(userId: string, role: string) {
  if (role === "TEACHER" || role === "ADMIN") {
    return prisma.class.findMany({
      where: { teacherId: userId },
      include: {
        _count: { select: { enrollments: true, assignments: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  const enrollments = await prisma.enrollment.findMany({
    where: { studentId: userId },
    include: {
      class: {
        include: {
          teacher: { select: { id: true, name: true } },
          _count: { select: { enrollments: true, assignments: true } },
        },
      },
    },
    orderBy: { joinedAt: "desc" },
  });

  return enrollments.map((e) => e.class);
}

export async function getClass(classId: string, userId: string) {
  const cls = await prisma.class.findUnique({
    where: { id: classId },
    include: {
      teacher: { select: { id: true, name: true, email: true } },
      _count: { select: { enrollments: true, assignments: true } },
    },
  });
  if (!cls) throw new Error("Class not found");
  return cls;
}
