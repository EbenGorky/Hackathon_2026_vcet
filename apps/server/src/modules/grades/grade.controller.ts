import { Request, Response } from "express";
import { CreateGradeRecordSchema } from "./grade.types.js";
import * as gradeService from "./grade.service.js";

export async function create(req: Request, res: Response) {
  try {
    const input = CreateGradeRecordSchema.parse(req.body);
    const record = await gradeService.createGradeRecord(input);
    res.status(201).json(record);
  } catch (error: any) {
    if (error.name === "ZodError") {
      res.status(400).json({ error: "Validation failed", details: error.errors });
      return;
    }
    res.status(500).json({ error: "Failed to create grade record" });
  }
}

export async function transcript(req: Request, res: Response) {
  try {
    const studentId = (req.params.studentId as string) || req.user!.sub;
    const data = await gradeService.getTranscript(studentId);
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to get transcript" });
  }
}

export async function byClass(req: Request, res: Response) {
  try {
    const classId = req.params.classId as string;
    const grades = await gradeService.getGradesByClass(classId);
    res.json(grades);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to get grades" });
  }
}
