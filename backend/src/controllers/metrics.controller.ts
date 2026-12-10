/**
 * @file metrics.controller.ts
 * @module backend/controllers
 *
 * Handler for the developer performance report, bound to the contract in
 * @css-atlas/shared/contracts/metrics.
 */
import * as contract from "@css-atlas/shared/contracts/metrics";
import { implement } from "../http/endpoint.js";
import { getPerformanceReport } from "../services/performance.service.js";

export const metricsEndpoints = [
  implement(contract.getPerformanceReport, (_input, caller) => getPerformanceReport(caller.asOf)),
];
