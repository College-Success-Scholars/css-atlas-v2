/**
 * @file app.ts
 * @module backend
 *
 * Express application factory for the CSS Atlas API.
 * Configures middleware, mounts all route groups under /api/*, and registers
 * the global error handler. This module exports the `app` instance — it does
 * not start an HTTP server (that is server.ts).
 *
 * ## Responsibilities
 * - Configure CORS (comma-separated origins from CORS_ORIGIN env var)
 * - Register global middleware: JSON body parser, request logger
 * - Mount domain route groups under /api/<domain>
 * - Provide a health-check endpoint at GET /
 * - Catch-all error handler that returns { error } JSON
 *
 * ## What belongs here
 * - App-level middleware registration (app.use())
 * - Route group mounting (app.use("/api/...", router))
 * - Global error handler
 *
 * ## What does NOT belong here
 * - Business logic or service calls
 * - Individual route/endpoint definitions (those live in routes/)
 * - Process lifecycle (startup, shutdown — that's server.ts)
 */
import express from "express";
import * as Sentry from "@sentry/node";
import cors from "cors";
import devRoutes from "./routes/dev.routes.js";
import memoRoutes from "./routes/memo.routes.js";
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import sessionLogRoutes from "./routes/session-log.routes.js";
import trafficRoutes from "./routes/traffic.routes.js";
import formLogRoutes from "./routes/form-log.routes.js";
import activityRoutes from "./routes/activity.routes.js";
import tutorReportRoutes from "./routes/tutor-report-log.routes.js";
import assignmentRoutes from "./routes/assignment.routes.js";
import opportunityRoutes from "./routes/opportunity.routes.js";
import tutoringRoutes from "./routes/tutoring.routes.js";
import attendanceRoutes from "./routes/attendance.routes.js";
import hoursBenchmarkRoutes from "./routes/hours-benchmark.routes.js";
import metricsRoutes from "./routes/metrics.routes.js";
import programDataRoutes from "./routes/program-data.routes.js";
import scheduleRoutes from "./routes/schedule.routes.js";
import { requestLogger } from "./middleware/request-logger.js";
import { errorHandler } from "./http/error-handler.js";
import { atlasApiRouter } from "./http/atlas-api.js";

// CORS: accepts comma-separated origins via CORS_ORIGIN env var
// e.g. "https://cssatlas.org,https://<frontend>.up.railway.app"
const allowedOrigins = (process.env.CORS_ORIGIN ?? "http://localhost:3000,http://localhost:3002")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

const app = express();

app.set("trust proxy", 1);
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
app.use(requestLogger);

app.get("/", (_req, res) => {
  res.json({ message: "CSS Atlas API" });
});

// The redesigned API (@css-atlas/shared/api/atlas); legacy routers below until each is migrated.
app.use(atlasApiRouter());
app.use(devRoutes);
app.use(memoRoutes);
app.use(authRoutes);
app.use(userRoutes);
app.use(sessionLogRoutes);
app.use(trafficRoutes);
app.use(formLogRoutes);
app.use(activityRoutes);
app.use(tutorReportRoutes);
app.use(assignmentRoutes); // contract-backed: paths come from @css-atlas/shared/contracts/assignments
app.use(opportunityRoutes); // contract-backed: paths come from @css-atlas/shared/contracts/opportunities
app.use(tutoringRoutes); // contract-backed: paths come from @css-atlas/shared/contracts/tutoring
app.use(attendanceRoutes); // contract-backed: paths come from @css-atlas/shared/contracts/attendance
app.use(hoursBenchmarkRoutes);
app.use(metricsRoutes); // contract-backed: paths come from @css-atlas/shared/contracts/metrics
app.use(programDataRoutes); // contract-backed: paths come from @css-atlas/shared/contracts/program-data
app.use(scheduleRoutes); // contract-backed: paths come from @css-atlas/shared/contracts/schedules

// Reports unhandled errors to Sentry, then hands them to our own JSON error handler.
Sentry.setupExpressErrorHandler(app);
app.use(errorHandler);

export { app };
export default app;
