import { Router } from "express";
import * as folderController from "./folder.controller.js";
import { authenticate } from "../../middleware/auth.middleware.js";

const router = Router();

router.use(authenticate);

router.post("/", folderController.create);
router.get("/", folderController.list);
router.get("/:id", folderController.get);
router.patch("/:id/rename", folderController.rename);
router.delete("/:id", folderController.remove);

export default router;
