/**
 * @file program-data.routes.ts
 * @module backend/routes
 *
 * /api/program-data. Paths, methods and minimum roles are declared in
 * @css-atlas/shared/contracts/program-data; this file only mounts them.
 */
import { toRouter } from "../http/endpoint.js";
import { programDataEndpoints } from "../controllers/program-data.controller.js";

export default toRouter(programDataEndpoints);
