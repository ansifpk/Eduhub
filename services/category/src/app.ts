import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import { errorHandler, NotFoundError } from "@eduhublearning/common";
import cookieParser from "cookie-parser";
import { instructorRouter } from "./presentation/routes/instructorRouter";
import { categoryRouter } from "./presentation/routes/categoryRouter";
const app = express();

app.set("trust proxy", true);
const allowedOrgins = JSON.parse(process.env.ORGINS ?? "[]");
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({ credentials: true, origin: allowedOrgins }));

app.use(cookieParser());

app.use("/category/admin", categoryRouter);
app.use("/category/instructor", instructorRouter);

// k8s probes: /healthz/live is liveness+startup (self-only); /healthz is
// readiness — 503 until the MongoDB connection is up.
app.get("/healthz/live", (_req, res) => {
  res.status(200).json({ status: "ok", service: "category-service" });
});
app.get("/healthz", (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({ status: dbReady ? "ok" : "degraded", db: dbReady });
});

app.all("*", (req, res) => {
  throw new NotFoundError("Path Not Found.");
});
app.use(errorHandler as any);

export {app}