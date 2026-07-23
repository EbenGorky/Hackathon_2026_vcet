import { Router } from "express";
import * as classController from "./class.controller.js";
import { authenticate, authorize } from "../../middleware/auth.middleware.js";

const router = Router();

router.use(authenticate);

router.post("/", authorize("TEACHER"), classController.create);
router.get("/", classController.list);
router.get("/:id", classController.get);
router.post("/:id/join", authorize("STUDENT"), classController.join);

export default router;
