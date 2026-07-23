import { Router } from "express";
import * as submissionController from "./submission.controller.js";
import { authenticate, authorize } from "../../middleware/auth.middleware.js";

const router = Router();

router.use(authenticate);

router.get("/my", submissionController.mySubmissions);

export function assignmentSubmissionRoutes(): Router {
  const r = Router();
  r.use(authenticate);
  r.post("/", authorize("STUDENT"), submissionController.submit);
  r.get("/", authorize("TEACHER"), submissionController.list);
  return r;
}

export function submissionGradeRoutes(): Router {
  const r = Router();
  r.use(authenticate);
  r.post("/:id/grade", authorize("TEACHER"), submissionController.grade);
  return r;
}

export default router;
