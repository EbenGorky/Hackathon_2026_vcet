import { z } from "zod";

export const CreateAssignmentSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().optional(),
  dueDate: z.string().datetime(),
  maxScore: z.number().int().positive(),
});

export type CreateAssignmentInput = z.infer<typeof CreateAssignmentSchema>;
