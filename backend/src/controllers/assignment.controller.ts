/**
 * @file assignment.controller.ts
 * @module backend/controllers
 *
 * Handlers for /api/assignments, bound to the contract in
 * @css-atlas/shared/contracts/assignments.
 */
import * as contract from "@css-atlas/shared/contracts/assignments";
import { implement } from "../http/endpoint.js";
import {
  archiveAssignment,
  createAssignment,
  listAssignments,
  setAssignmentCompletion,
  updateAssignment,
} from "../services/assignment.service.js";

export const assignmentEndpoints = [
  implement(contract.listAssignments, () => listAssignments()),

  implement(contract.createAssignment, ({ body }) => createAssignment(body)),

  implement(contract.updateAssignment, ({ params, body }) => updateAssignment(params.id, body)),

  implement(contract.archiveAssignment, ({ params }) => archiveAssignment(params.id)),

  implement(contract.setAssignmentCompletion, ({ params, body }) =>
    setAssignmentCompletion(params.id, body.completed),
  ),
];
