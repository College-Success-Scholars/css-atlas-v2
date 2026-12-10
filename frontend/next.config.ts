/**
 * @file next.config.ts
 * @module frontend
 *
 * Next.js configuration for the CSS Atlas frontend.
 * Builds a standalone server (see Dockerfile.frontend). outputFileTracingRoot
 * is the repo root so the trace includes the @css-atlas/shared workspace package.
 *
 * ## What belongs here
 * - Next.js build and runtime configuration
 *
 * ## What does NOT belong here
 * - Environment variable defaults (use .env.local)
 * - Route configuration (that's in app/ directory structure)
 */
import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

const frontendDir = path.dirname(fileURLToPath(import.meta.url));
/** Repo root: npm workspaces hoist dependencies here, and @css-atlas/shared lives under it. */
const repoRoot = path.resolve(frontendDir, "..");

const nextConfig: NextConfig = {
  // Deployment envs only set the server-only BACKEND_URL (read by lib/server/api-client.ts).
  // Browser code can only ever see NEXT_PUBLIC_-prefixed vars inlined at build time, so alias
  // it here — this is a name bridge for one existing var, not a hardcoded default/fallback value.
  env: {
    NEXT_PUBLIC_BACKEND_URL: process.env.NEXT_PUBLIC_BACKEND_URL || process.env.BACKEND_URL,
  },
  output: "standalone",
  outputFileTracingRoot: repoRoot,
};

// Sentry build-time instrumentation. Source maps are uploaded only when
// SENTRY_AUTH_TOKEN is set (the Railway build); otherwise this step is skipped.
export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  telemetry: false,
});
