/**
 * @file event.controller.ts
 * @module backend/controllers
 *
 * Handlers for the AtlasApi `events` group (@css-atlas/shared/api/events).
 */
import { HttpApiBuilder } from "effect/http-api";
import { AtlasApi } from "@css-atlas/shared/api/atlas";
import { listEvents } from "../services/program-calendar.service.js";

export const EventsLive = HttpApiBuilder.group(AtlasApi, "events", (handlers) =>
  handlers.handle("list", ({ query }) => listEvents(query)),
);
