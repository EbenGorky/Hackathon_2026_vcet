import { PrismaClient } from "@prisma/client";
import { CreateGradeRecordInput } from "./grade.types.js";

const prisma = new PrismaClient();

export async function createGradeRecord(input: CreateGradeRecordInput) {
  const existing = await prisma.gradeRecord.findUnique({
    where: { studentId_classId_term: { studentId: input.studentId, classId: input.classId, term: input.term } },
  });

  if (existing) {
    return prisma.gradeRecord.update({
      where: { id: existing.id },
      data: { marks: input.marks, gpaPoint: input.gpaPoint },
    });
  }

  return prisma.gradeRecord.create({ data: input });
}

export async function getTranscript(studentId: string) {
  const records = await prisma.gradeRecord.findMany({
    where: { studentId },
    include: {
      class: { select: { id: true, name: true, subject: true } },
    },
    orderBy: { term: "desc" },
  });

  const totalPoints = records.reduce((sum, r) => sum + Number(r.gpaPoint), 0);
  const gpa = records.length > 0 ? (totalPoints / records.length).toFixed(2) : "0.00";

  return { records, gpa };
}

export async function getGradesByClass(classId: string) {
  return prisma.gradeRecord.findMany({
    where: { classId },
    include: {
      student: { select: { id: true, name: true, email: true } },
    },
    orderBy: { marks: "desc" },
  });
}
