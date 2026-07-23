import { z } from "zod";

export const MarkAttendanceSchema = z.object({
  date: z.string().date(),
  records: z.array(z.object({
    studentId: z.string().uuid(),
    status: z.enum(["PRESENT", "ABSENT", "LATE"]),
  })),
});

export type MarkAttendanceInput = z.infer<typeof MarkAttendanceSchema>;
