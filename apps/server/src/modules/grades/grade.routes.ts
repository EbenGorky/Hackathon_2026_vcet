import { Router } from "express";
import * as gradeController from "./grade.controller.js";
import { authenticate, authorize } from "../../middleware/auth.middleware.js";

const router = Router();

router.use(authenticate);

router.post("/", authorize("TEACHER", "ADMIN"), gradeController.create);
router.get("/transcript", gradeController.transcript);
router.get("/transcript/:studentId", authorize("TEACHER", "ADMIN"), gradeController.transcript);
router.get("/class/:classId", gradeController.byClass);

export default router;
