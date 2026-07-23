import { PrismaClient } from "@prisma/client";
import { MarkAttendanceInput } from "./attendance.types.js";

const prisma = new PrismaClient();

export async function markAttendance(classId: string, input: MarkAttendanceInput) {
  const date = new Date(input.date);

  const results = [];
  for (const record of input.records) {
    const existing = await prisma.attendance.findUnique({
      where: { classId_studentId_date: { classId, studentId: record.studentId, date } },
    });

    if (existing) {
      const updated = await prisma.attendance.update({
        where: { id: existing.id },
        data: { status: record.status },
      });
      results.push(updated);
    } else {
      const created = await prisma.attendance.create({
        data: {
          classId,
          studentId: record.studentId,
          date,
          status: record.status,
        },
      });
      results.push(created);
    }
  }

  return results;
}

export async function getAttendance(classId: string, date?: string) {
  const where: any = { classId };
  if (date) {
    where.date = new Date(date);
  }

  return prisma.attendance.findMany({
    where,
    include: {
      student: { select: { id: true, name: true, email: true } },
    },
    orderBy: { date: "desc" },
  });
}

export async function getStudentAttendance(studentId: string, classId?: string) {
  const where: any = { studentId };
  if (classId) {
    where.classId = classId;
  }

  const records = await prisma.attendance.findMany({
    where,
    include: {
      class: { select: { id: true, name: true, subject: true } },
    },
    orderBy: { date: "desc" },
  });

  const total = records.length;
  const present = records.filter((r) => r.status === "PRESENT").length;
  const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

  return { records, total, present, percentage };
}
