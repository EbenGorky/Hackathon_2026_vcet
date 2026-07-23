import { z } from "zod";

export const CreateClassSchema = z.object({
  name: z.string().min(1).max(255),
  subject: z.string().min(1).max(100),
});

export const JoinClassSchema = z.object({
  joinCode: z.string().length(6),
});

export type CreateClassInput = z.infer<typeof CreateClassSchema>;
export type JoinClassInput = z.infer<typeof JoinClassSchema>;
