import { Request, Response } from "express";
import { SubmitAssignmentSchema, GradeSubmissionSchema } from "./submission.types.js";
import * as submissionService from "./submission.service.js";

export async function submit(req: Request, res: Response) {
  try {
    const assignmentId = req.params.assignmentId as string;
    const input = SubmitAssignmentSchema.parse(req.body);
    const submission = await submissionService.submitAssignment(assignmentId, req.user!.sub, input.fileId);
    res.status(201).json(submission);
  } catch (error: any) {
    if (error.name === "ZodError") {
      res.status(400).json({ error: "Validation failed", details: error.errors });
      return;
    }
    if (error.message === "Already submitted") {
      res.status(409).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: error.message || "Failed to submit" });
  }
}

export async function list(req: Request, res: Response) {
  try {
    const assignmentId = req.params.assignmentId as string;
    const submissions = await submissionService.listSubmissions(assignmentId);
    res.json(submissions);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to list submissions" });
  }
}

export async function grade(req: Request, res: Response) {
  try {
    const submissionId = req.params.id as string;
    const input = GradeSubmissionSchema.parse(req.body);
    const submission = await submissionService.gradeSubmission(submissionId, input.grade, input.feedback);
    res.json(submission);
  } catch (error: any) {
    if (error.name === "ZodError") {
      res.status(400).json({ error: "Validation failed", details: error.errors });
      return;
    }
    res.status(500).json({ error: error.message || "Failed to grade" });
  }
}

export async function mySubmissions(req: Request, res: Response) {
  try {
    const classId = req.query.classId as string | undefined;
    const submissions = await submissionService.getStudentSubmissions(req.user!.sub, classId);
    res.json(submissions);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to get submissions" });
  }
}
