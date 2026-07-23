import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import authRoutes from "./modules/auth/auth.routes.js";
import fileRoutes from "./modules/files/file.routes.js";
import folderRoutes from "./modules/folders/folder.routes.js";
import classRoutes from "./modules/classes/class.routes.js";
import assignmentRoutes, { classAssignmentRoutes } from "./modules/assignments/assignment.routes.js";
import { errorHandler } from "./middleware/error.middleware.js";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/auth", authRoutes);
app.use("/api/files", fileRoutes);
app.use("/api/folders", folderRoutes);
app.use("/api/classes", classRoutes);
app.use("/api/classes/:classId/assignments", classAssignmentRoutes());
app.use("/api/assignments", assignmentRoutes);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`[server] running on http://localhost:${PORT}`);
});

export default app;
