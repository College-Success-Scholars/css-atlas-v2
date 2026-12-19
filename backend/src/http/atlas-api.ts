/**
 * @file atlas-api.ts
 * @module backend/http
 *
 * Serves AtlasApi (@css-atlas/shared/api/atlas) inside the Express app while
 * the legacy contract routes are migrated onto it. Each AtlasApi endpoint is
 * mounted at its own path, so Express hands only those requests to the Effect
 * web handler and every other path still reaches the legacy routers.
 *
 * The handler runs inside runWithToken so services keep using the
 * user-scoped Supabase client (RLS applies), as on legacy routes.
 */
import { Router, type Request, type RequestHandler } from "express";
import * as Sentry from "@sentry/node";
import { ErrorReporter, Layer } from "effect";
import { HttpRouter, HttpServer } from "effect/http";
import { HttpApi, HttpApiBuilder, HttpApiMiddleware } from "effect/http-api";
import { AtlasApi } from "@css-atlas/shared/api/atlas";
import { runWithToken } from "../supabase/client.js";
import { EventsLive } from "../controllers/event.controller.js";
import { AuthenticationLive } from "./authentication.js";

const ApiLive = HttpApiBuilder.layer(AtlasApi).pipe(
  Layer.provide(EventsLive),
  Layer.provide([AuthenticationLive, HttpApiMiddleware.layerProblemDetails({ includeDetails: true })]),
  Layer.provide(HttpServer.layerServices),
  // Defects never reach Express's Sentry error handler, so report them here.
  Layer.provide(ErrorReporter.layer([ErrorReporter.make(({ error }) => void Sentry.captureException(error))])),
);

// Express already logs every request (middleware/request-logger.ts).
const { handler } = HttpRouter.toWebHandler(ApiLive, { disableLogger: true });

function toWebRequest(req: Request): globalThis.Request {
  const headers = new Headers();
  for (const [name, value] of Object.entries(req.headers)) {
    if (value === undefined) continue;
    for (const item of Array.isArray(value) ? value : [value]) headers.append(name, item);
  }
  // express.json() has already read the body; re-serialize it.
  const hasBody = req.method !== "GET" && req.method !== "HEAD" && req.body !== undefined;
  return new globalThis.Request(`http://${req.headers.host ?? "localhost"}${req.originalUrl}`, {
    method: req.method,
    headers,
    ...(hasBody ? { body: JSON.stringify(req.body) } : {}),
  });
}

const serve: RequestHandler = (req, res, next) => {
  const token = req.headers.authorization?.startsWith("Bearer ") ? req.headers.authorization.slice(7) : "";
  runWithToken(token, () => handler(toWebRequest(req)))
    .then(async (response) => {
      res.status(response.status);
      response.headers.forEach((value, name) => res.setHeader(name, value));
      res.end(Buffer.from(await response.arrayBuffer()));
    })
    .catch(next);
};

/** find-my-way escapes a literal colon as `::` (`/:id::approve`); path-to-regexp as `\:`. */
const toExpressPath = (path: string) => path.replaceAll("::", "\\:");

/** Express routes for every AtlasApi endpoint, each forwarding to the Effect handler. */
export function atlasApiRouter(): Router {
  const router = Router();
  HttpApi.reflect(AtlasApi, {
    onGroup: () => undefined,
    onEndpoint: ({ endpoint }) => {
      const method = endpoint.method.toLowerCase() as "get" | "post" | "put" | "patch" | "delete";
      router[method](toExpressPath(endpoint.path), serve);
    },
  });
  return router;
}
