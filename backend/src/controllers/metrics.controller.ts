/**
 * @file metrics.controller.ts
 * @module backend/controllers
 *
 * Handlers for performance measurement, bound to the contract in
 * @css-atlas/shared/contracts/metrics: Web Vitals intake from the frontend
 * and the developer performance report.
 */
import * as contract from "@css-atlas/shared/contracts/metrics";
import { implement } from "../http/endpoint.js";
import { getPerformanceReport, saveWebVitals } from "../services/performance.service.js";

export const metricsEndpoints = [
  implement(contract.reportWebVitals, ({ body }, caller) => saveWebVitals(body.samples, caller.asOf)),
  implement(contract.getPerformanceReport, (_input, caller) => getPerformanceReport(caller.asOf)),
];
