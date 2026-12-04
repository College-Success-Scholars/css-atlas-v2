/**
 * @file opportunity.routes.ts
 * @module backend/routes
 *
 * /api/opportunities. Paths, methods and minimum roles are declared in
 * @css-atlas/shared/contracts/opportunities; this file only mounts them.
 */
import { toRouter } from "../http/endpoint.js";
import { opportunityEndpoints } from "../controllers/opportunity.controller.js";

export default toRouter(opportunityEndpoints);
