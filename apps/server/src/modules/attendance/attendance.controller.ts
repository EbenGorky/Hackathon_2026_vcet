import { Request, Response } from "express";
import { MarkAttendanceSchema } from "./attendance.types.js";
import * as attendanceService from "./attendance.service.js";

export async function mark(req: Request, res: Response) {
  try {
    const classId = req.params.classId as string;
    const input = MarkAttendanceSchema.parse(req.body);
    const records = await attendanceService.markAttendance(classId, input);
    res.json(records);
  } catch (error: any) {
    if (error.name === "ZodError") {
      res.status(400).json({ error: "Validation failed", details: error.errors });
      return;
    }
    res.status(500).json({ error: "Failed to mark attendance" });
  }
}

export async function get(req: Request, res: Response) {
  try {
    const classId = req.params.classId as string;
    const date = req.query.date as string | undefined;
    const records = await attendanceService.getAttendance(classId, date);
    res.json(records);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to get attendance" });
  }
}

export async function myAttendance(req: Request, res: Response) {
  try {
    const classId = req.query.classId as string | undefined;
    const data = await attendanceService.getStudentAttendance(req.user!.sub, classId);
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to get attendance" });
  }
}
