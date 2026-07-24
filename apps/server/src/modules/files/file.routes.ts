import { Router } from "express";
import multer from "multer";
import * as fileController from "./file.controller.js";
import { authenticate } from "../../middleware/auth.middleware.js";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });

const router = Router();

router.use(authenticate);

router.post("/", upload.single("file"), fileController.upload);
router.get("/", fileController.list);
router.get("/shared", fileController.listShared);
router.get("/trash", fileController.trash);
router.get("/:id", fileController.get);
router.get("/:id/download", fileController.download);
router.get("/:id/versions", fileController.versions);
router.post("/:id/versions/:version/restore", fileController.restoreVersion);
router.patch("/:id/move", fileController.move);
router.delete("/:id", fileController.remove);
router.post("/:id/restore", fileController.restore);
router.delete("/:id/permanent", fileController.permanentRemove);

export default router;
