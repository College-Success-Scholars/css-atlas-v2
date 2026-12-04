/**
 * @file tutoring.controller.ts
 * @module backend/controllers
 *
 * Handlers for /api/tutoring, bound to the contract in
 * @css-atlas/shared/contracts/tutoring.
 */
import * as contract from "@css-atlas/shared/contracts/tutoring";
import { implement } from "../http/endpoint.js";
import {
  addSessionScholar,
  archiveSession,
  createSession,
  createTutor,
  createTutorProfile,
  getMine,
  getOverview,
  getTutorInvite,
  putMine,
  removeSessionScholar,
  updateTutor,
} from "../services/tutoring.service.js";

export const tutoringEndpoints = [
  implement(contract.getTutoringOverview, () => getOverview()),

  implement(contract.getMyTutoring, () => getMine()),

  implement(contract.putMyTutoring, ({ body }) => putMine(body)),

  implement(contract.createTutor, ({ body }) => createTutor(body)),

  implement(contract.updateTutor, ({ params, body }) => updateTutor(params.id, body)),

  implement(contract.createSession, ({ body }) => createSession(body)),

  implement(contract.archiveSession, ({ params }) => archiveSession(params.id)),

  implement(contract.addSessionScholar, ({ params }) => addSessionScholar(params.id, params.uid)),

  implement(contract.removeSessionScholar, ({ params }) => removeSessionScholar(params.id, params.uid)),

  implement(contract.getTutorInvite, () => getTutorInvite()),

  implement(contract.createTutorProfile, ({ body }) => createTutorProfile(body)),
];
