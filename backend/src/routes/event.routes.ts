/**
 * @file event.routes.ts
 * @module backend/routes
 *
 * /api/events. Paths, methods and minimum roles are declared in
 * @css-atlas/shared/contracts/events; this file only mounts them.
 */
import { toRouter } from "../http/endpoint.js";
import { eventEndpoints } from "../controllers/event.controller.js";

export default toRouter(eventEndpoints);
