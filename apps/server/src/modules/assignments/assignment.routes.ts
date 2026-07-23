import { Router } from "express";
import * as assignmentController from "./assignment.controller.js";
import { authenticate, authorize } from "../../middleware/auth.middleware.js";

const router = Router();

router.use(authenticate);

router.get("/:id", assignmentController.get);

export default router;

export function classAssignmentRoutes(): Router {
  const r = Router();
  r.use(authenticate);
  r.post("/", authorize("TEACHER"), assignmentController.create);
  r.get("/", assignmentController.list);
  return r;
}
