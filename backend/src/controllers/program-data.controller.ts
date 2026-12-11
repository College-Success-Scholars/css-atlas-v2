/**
 * @file program-data.controller.ts
 * @module backend/controllers
 *
 * Handlers for /api/program-data, bound to the contract in
 * @css-atlas/shared/contracts/program-data.
 */
import * as contract from "@css-atlas/shared/contracts/program-data";
import { implement } from "../http/endpoint.js";
import { exportSemester, listSemesters } from "../services/program-data-export.service.js";

export const programDataEndpoints = [
  implement(contract.listSemesters, () => listSemesters()),
  implement(contract.exportSemester, ({ params }) => exportSemester(params.semesterId)),
];
