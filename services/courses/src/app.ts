import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { errorHandler, NotFoundError } from '@eduhublearning/common';
import { adminRoute } from './presentation/routes/adminRouter';
import { instructorRoute } from './presentation/routes/instructorRoute';
import { userRoute } from './presentation/routes/userRoute';


const app = express();
app.use(cookieParser());
app.set("trust proxy", true);
const allowedOrgins = JSON.parse(process.env.ORGINS!);

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use(cors({ credentials: true, origin: allowedOrgins }));
app.use("/course/admin", adminRoute);
app.use("/course/instructor", instructorRoute);
app.use("/course/user", userRoute);

// k8s probes: /healthz/live is liveness+startup (self-only); /healthz is
// readiness — 503 until the MongoDB connection is up.
app.get("/healthz/live", (_req, res) => {
  res.status(200).json({ status: "ok", service: "course-service" });
});
app.get("/healthz", (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({ status: dbReady ? "ok" : "degraded", db: dbReady });
});

app.use("*", (req, res) => {
  throw new NotFoundError("Path Not Found.");
});
app.use(errorHandler as any);

export {app};