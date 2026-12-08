/**
 * @file metrics.routes.ts
 * @module backend/routes
 *
 * /api/metrics/web-vitals and /api/dev/performance. Paths, methods and minimum
 * roles are declared in @css-atlas/shared/contracts/metrics; this file only mounts them.
 */
import { toRouter } from "../http/endpoint.js";
import { metricsEndpoints } from "../controllers/metrics.controller.js";

export default toRouter(metricsEndpoints);
