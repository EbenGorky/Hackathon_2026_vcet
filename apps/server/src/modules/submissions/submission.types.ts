import { z } from "zod";

export const SubmitAssignmentSchema = z.object({
  fileId: z.string().uuid(),
});

export const GradeSubmissionSchema = z.object({
  grade: z.number().int().min(0),
  feedback: z.string().optional(),
});

export type SubmitAssignmentInput = z.infer<typeof SubmitAssignmentSchema>;
export type GradeSubmissionInput = z.infer<typeof GradeSubmissionSchema>;
