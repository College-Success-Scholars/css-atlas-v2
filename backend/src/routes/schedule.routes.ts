/**
 * @file schedule.routes.ts
 * @module backend/routes
 *
 * /api/scholars/:uid/schedule and /api/schedule-requests. Paths, methods and
 * minimum roles are declared in @css-atlas/shared/contracts/schedules; this
 * file only mounts them.
 */
import { toRouter } from "../http/endpoint.js";
import { scheduleEndpoints } from "../controllers/schedule.controller.js";

export default toRouter(scheduleEndpoints);
