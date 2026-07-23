import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function submitAssignment(assignmentId: string, studentId: string, fileId: string) {
  const assignment = await prisma.assignment.findUnique({ where: { id: assignmentId } });
  if (!assignment) throw new Error("Assignment not found");

  const existing = await prisma.submission.findUnique({
    where: { assignmentId_studentId: { assignmentId, studentId } },
  });
  if (existing) throw new Error("Already submitted");

  const file = await prisma.file.findFirst({
    where: { id: fileId, ownerId: studentId, deletedAt: null },
  });
  if (!file) throw new Error("File not found");

  return prisma.submission.create({
    data: {
      assignmentId,
      studentId,
      fileId,
      status: "submitted",
    },
    include: {
      assignment: { select: { id: true, title: true } },
      file: { select: { id: true, name: true } },
    },
  });
}

export async function listSubmissions(assignmentId: string) {
  return prisma.submission.findMany({
    where: { assignmentId },
    include: {
      student: { select: { id: true, name: true, email: true } },
      file: { select: { id: true, name: true, mimeType: true } },
    },
    orderBy: { submittedAt: "desc" },
  });
}

export async function gradeSubmission(submissionId: string, grade: number, feedback?: string) {
  const submission = await prisma.submission.findUnique({ where: { id: submissionId } });
  if (!submission) throw new Error("Submission not found");

  return prisma.submission.update({
    where: { id: submissionId },
    data: {
      grade,
      feedback: feedback || null,
      status: "graded",
    },
    include: {
      student: { select: { id: true, name: true } },
      assignment: { select: { id: true, title: true, maxScore: true } },
    },
  });
}

export async function getStudentSubmissions(studentId: string, classId?: string) {
  const where: any = { studentId };
  if (classId) {
    where.assignment = { classId };
  }

  return prisma.submission.findMany({
    where,
    include: {
      assignment: {
        select: { id: true, title: true, dueDate: true, maxScore: true, classId: true },
      },
      file: { select: { id: true, name: true } },
    },
    orderBy: { submittedAt: "desc" },
  });
}
