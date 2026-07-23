import { PrismaClient } from "@prisma/client";
import { CreateAssignmentInput } from "./assignment.types.js";

const prisma = new PrismaClient();

export async function createAssignment(classId: string, teacherId: string, input: CreateAssignmentInput) {
  const cls = await prisma.class.findFirst({
    where: { id: classId, teacherId },
  });
  if (!cls) throw new Error("Class not found or not authorized");

  return prisma.assignment.create({
    data: {
      classId,
      title: input.title,
      description: input.description || null,
      dueDate: new Date(input.dueDate),
      maxScore: input.maxScore,
    },
    include: {
      class: { select: { id: true, name: true } },
      _count: { select: { submissions: true } },
    },
  });
}

export async function listByClass(classId: string) {
  return prisma.assignment.findMany({
    where: { classId },
    include: {
      _count: { select: { submissions: true } },
    },
    orderBy: { dueDate: "asc" },
  });
}

export async function getAssignment(assignmentId: string) {
  const assignment = await prisma.assignment.findUnique({
    where: { id: assignmentId },
    include: {
      class: { select: { id: true, name: true, subject: true } },
      _count: { select: { submissions: true } },
    },
  });
  if (!assignment) throw new Error("Assignment not found");
  return assignment;
}
