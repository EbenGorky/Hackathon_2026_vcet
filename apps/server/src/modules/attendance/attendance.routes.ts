import { Router } from "express";
import * as attendanceController from "./attendance.controller.js";
import { authenticate, authorize } from "../../middleware/auth.middleware.js";

const router = Router();

router.use(authenticate);

router.get("/my", attendanceController.myAttendance);

export function classAttendanceRoutes(): Router {
  const r = Router();
  r.use(authenticate);
  r.post("/", authorize("TEACHER"), attendanceController.mark);
  r.get("/", attendanceController.get);
  return r;
}

export default router;
