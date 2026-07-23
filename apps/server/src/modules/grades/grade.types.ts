import { z } from "zod";

export const CreateGradeRecordSchema = z.object({
  studentId: z.string().uuid(),
  classId: z.string().uuid(),
  term: z.string().min(1).max(50),
  marks: z.number().int().min(0),
  gpaPoint: z.number().min(0).max(4),
});

export type CreateGradeRecordInput = z.infer<typeof CreateGradeRecordSchema>;
