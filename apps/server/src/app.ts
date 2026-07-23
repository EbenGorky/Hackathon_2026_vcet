import express from "express";
import cors from "cors";
import authRoutes from "./modules/auth/auth.routes.js";
import fileRoutes from "./modules/files/file.routes.js";
import folderRoutes from "./modules/folders/folder.routes.js";
import classRoutes from "./modules/classes/class.routes.js";
import assignmentRoutes, { classAssignmentRoutes } from "./modules/assignments/assignment.routes.js";
import submissionRoutes, { assignmentSubmissionRoutes, submissionGradeRoutes } from "./modules/submissions/submission.routes.js";
import attendanceRoutes, { classAttendanceRoutes } from "./modules/attendance/attendance.routes.js";
import gradeRoutes from "./modules/grades/grade.routes.js";
import { errorHandler } from "./middleware/error.middleware.js";

const app = express();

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
app.use("/api/classes/:classId/attendance", classAttendanceRoutes());
app.use("/api/assignments", assignmentRoutes);
app.use("/api/assignments/:assignmentId/submissions", assignmentSubmissionRoutes());
app.use("/api/submissions", submissionRoutes);
app.use("/api/submissions", submissionGradeRoutes());
app.use("/api/attendance", attendanceRoutes);
app.use("/api/grades", gradeRoutes);

app.use(errorHandler);

export default app;
