/**
 * @file schedule.controller.ts
 * @module backend/controllers
 *
 * Handlers for scholar schedule changes, bound to the contract in
 * @css-atlas/shared/contracts/schedules.
 */
import * as contract from "@css-atlas/shared/contracts/schedules";
import { implement } from "../http/endpoint.js";
import {
  approveScheduleRequest,
  cancelScheduleRequest,
  getScholarSchedule,
  listScheduleRequests,
  rejectScheduleRequest,
  submitScheduleChange,
} from "../services/schedule-change.service.js";

export const scheduleEndpoints = [
  implement(contract.getScholarSchedule, ({ params }) => getScholarSchedule(params.uid)),

  implement(contract.submitScheduleChange, ({ params, body }) => submitScheduleChange(params.uid, body)),

  implement(contract.listScheduleRequests, () => listScheduleRequests()),

  implement(contract.approveScheduleRequest, ({ params }) => approveScheduleRequest(params.id)),

  implement(contract.rejectScheduleRequest, ({ params, body }) => rejectScheduleRequest(params.id, body.note)),

  implement(contract.cancelScheduleRequest, ({ params }) => cancelScheduleRequest(params.id)),
];
