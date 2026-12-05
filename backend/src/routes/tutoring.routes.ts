/**
 * @file tutoring.routes.ts
 * @module backend/routes
 *
 * /api/tutoring. Paths, methods and minimum roles are declared in
 * @css-atlas/shared/contracts/tutoring; this file only mounts them.
 */
import { toRouter } from "../http/endpoint.js";
import { tutoringEndpoints } from "../controllers/tutoring.controller.js";

export default toRouter(tutoringEndpoints);
