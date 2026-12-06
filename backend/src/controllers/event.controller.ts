/**
 * @file event.controller.ts
 * @module backend/controllers
 *
 * Handlers for /api/events, bound to the contract in
 * @css-atlas/shared/contracts/events.
 */
import * as contract from "@css-atlas/shared/contracts/events";
import { implement } from "../http/endpoint.js";
import { listUpcomingEvents } from "../services/program-calendar.service.js";

export const eventEndpoints = [implement(contract.listUpcomingEvents, ({ query }) => listUpcomingEvents(query.days))];
