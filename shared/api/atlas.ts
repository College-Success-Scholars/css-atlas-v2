/**
 * @file api/atlas.ts
 * @module shared/api
 *
 * The CSS Atlas API, designed resource-first (docs: API design guide). The
 * backend serves it and the frontend calls it through a client derived from
 * it, so a path, input or output shape is described only here.
 *
 * Every group sits behind Authentication; requests that fail decoding become
 * 400 problems; unknown query parameters are rejected so a typo cannot
 * silently widen a List.
 */
import { HttpApi, HttpApiMiddleware } from "effect/http-api";
import { Authentication } from "./authentication.js";
import { EventsGroup } from "./events.js";

export const AtlasApi = HttpApi.make("atlas")
  .add(EventsGroup)
  .middleware(HttpApiMiddleware.ProblemDetails)
  .middleware(Authentication)
  .annotate(HttpApi.QueryParseOptions, { onExcessProperty: "error" });
