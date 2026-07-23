import { Request, Response } from "express";
import { CreateAssignmentSchema } from "./assignment.types.js";
import * as assignmentService from "./assignment.service.js";

export async function create(req: Request, res: Response) {
  try {
    const classId = req.params.classId as string;
    const input = CreateAssignmentSchema.parse(req.body);
    const assignment = await assignmentService.createAssignment(classId, req.user!.sub, input);
    res.status(201).json(assignment);
  } catch (error: any) {
    if (error.name === "ZodError") {
      res.status(400).json({ error: "Validation failed", details: error.errors });
      return;
    }
    if (error.message === "Class not found or not authorized") {
      res.status(404).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: "Failed to create assignment" });
  }
}

export async function list(req: Request, res: Response) {
  try {
    const classId = req.params.classId as string;
    const assignments = await assignmentService.listByClass(classId);
    res.json(assignments);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to list assignments" });
  }
}

export async function get(req: Request, res: Response) {
  try {
    const id = req.params.id as string;
    const assignment = await assignmentService.getAssignment(id);
    res.json(assignment);
  } catch (error: any) {
    if (error.message === "Assignment not found") {
      res.status(404).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: "Failed to get assignment" });
  }
}
