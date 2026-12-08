/**
 * @file request-logger.ts
 * @module backend/middleware
 *
 * Express middleware that logs every incoming HTTP request.
 * Attaches a "finish" listener to the response so it can capture
 * the final status code and total duration after the handler completes.
 *
 * ## Responsibilities
 * - Log HTTP method, full URL, response status code, and duration (ms)
 * - Record the same request for RED metrics under its route pattern
 *
 * ## What belongs here
 * - Application-wide request/response logging
 *
 * ## What does NOT belong here
 * - Authentication logic (see middleware/auth.middleware.ts)
 * - Route-specific middleware
 */
import type { Request, Response, NextFunction } from "express";
import { recordRequest } from "../utils/request-metrics.js";

function getRequestUrl(req: Request): string {
  const host = req.get("host") ?? "localhost";
  const protocol = req.protocol || "http";
  return `${protocol}://${host}${req.originalUrl}`;
}

/** The matched Express pattern (e.g. /api/users/:uid), so ids never become separate series. */
function routePattern(req: Request): string {
  const path = (req.route as { path?: unknown } | undefined)?.path;
  return path === undefined ? "(unmatched)" : `${req.baseUrl}${String(path)}`;
}

/**
 * Logs each incoming API request with method, full URL, status, and duration,
 * and records it for the performance report.
 */
export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const start = performance.now();
  const method = req.method;
  const url = getRequestUrl(req);

  res.on("finish", () => {
    const durationMs = Math.round(performance.now() - start);
    recordRequest(method, routePattern(req), res.statusCode, durationMs, Date.now());
    console.log(`[API] ${method} ${url} — ${res.statusCode} (${durationMs}ms)`);
  });

  next();
}
