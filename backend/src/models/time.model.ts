/**
 * @file time.model.ts
 * @module backend/models
 *
 * Re-exports time-related constants and types from the shared library.
 * Provides backend code with a local import path for academic calendar
 * configuration and campus week date range types.
 *
 * ## What belongs here
 * - Re-exports of time constants and types from @css-atlas/shared
 *
 * ## What does NOT belong here
 * - Any runtime functions (those are in time.service.ts)
 * - Time constants defined outside the shared library
 */

export type { WeekDateRange } from "@css-atlas/shared/time-types";
