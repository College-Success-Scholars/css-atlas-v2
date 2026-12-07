/**
 * @file opportunity.controller.ts
 * @module backend/controllers
 *
 * Handlers for /api/opportunities, bound to the contract in
 * @css-atlas/shared/contracts/opportunities.
 */
import * as contract from "@css-atlas/shared/contracts/opportunities";
import { implement } from "../http/endpoint.js";
import {
  approveOpportunity,
  createOpportunity,
  listOpportunities,
  removeOpportunity,
  reportOpportunityOutcome,
  saveOpportunityPreferences,
  updateOpportunity,
} from "../services/opportunity.service.js";

export const opportunityEndpoints = [
  implement(contract.listOpportunities, () => listOpportunities()),

  implement(contract.createOpportunity, ({ body }) => createOpportunity(body)),

  implement(contract.updateOpportunity, ({ params, body }) => updateOpportunity(params.id, body)),

  implement(contract.removeOpportunity, ({ params }) => removeOpportunity(params.id)),

  implement(contract.approveOpportunity, ({ params }) => approveOpportunity(params.id)),

  implement(contract.saveOpportunityPreferences, ({ body }) => saveOpportunityPreferences(body)),

  implement(contract.reportOpportunityOutcome, ({ params }) => reportOpportunityOutcome(params.id)),
];
