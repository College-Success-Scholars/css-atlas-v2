/**
 * @file assignment.routes.ts
 * @module backend/routes
 *
 * /api/assignments. Paths, methods and minimum roles are declared in
 * @css-atlas/shared/contracts/assignments; this file only mounts them.
 */
import { toRouter } from "../http/endpoint.js";
import { assignmentEndpoints } from "../controllers/assignment.controller.js";

export default toRouter(assignmentEndpoints);
