import express from "express";
import mongoose from "mongoose";
import { adminRouter } from "./presentation/routers/adminRouter";
import cors from "cors";
import cookieParser from "cookie-parser";
import { errorHandler, NotFoundError } from "@eduhublearning/common";
import { userRouter } from "./presentation/routers/userRouter";
import { instructorRouter } from "./presentation/routers/instructorRouter";
import {createServer} from 'http';
import client from '@prometheus-io/client';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
const collectDefaultMetrics = client.collectDefaultMetrics;
collectDefaultMetrics();

app.set("trust proxy", true);

export const allowedOrgins = JSON.parse(process.env.ORGINS ?? "[]");

app.use(
  cors({
    origin: allowedOrgins,
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/auth/metrics",async (req,res)=>{
  res.set("Content-Type", client.register.contentType);
  res.end(await client.register.metrics())
})
app.use("/auth/user", userRouter);
app.use("/auth/admin", adminRouter);
app.use("/auth/instructor", instructorRouter);

// k8s probes: /healthz/live is liveness+startup (self-only — an answer means
// alive); /healthz is readiness — 503 until the MongoDB connection is up, so
// an unready pod is kept out of Service endpoints.
app.get("/healthz/live", (_req, res) => {
  res.status(200).json({ status: "ok", service: "auth-service" });
});
app.get("/healthz", (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({ status: dbReady ? "ok" : "degraded", db: dbReady });
});

app.use("*", (req, res) => {
  throw new NotFoundError("Path Not Found.");
});
app.use(errorHandler as any);
const httpServer = createServer(app);
export { httpServer };  