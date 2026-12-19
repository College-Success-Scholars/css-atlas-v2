/**
 * @file api/list.ts
 * @module shared/api
 *
 * The one List convention: every collection answers `{ items, nextPageToken? }`
 * and takes `pageSize` and `pageToken`. The token is opaque to clients; today
 * it encodes an offset, and can switch to keyset pagination without a client
 * change. The last page has no token.
 */
import { Effect, Schema } from "effect";
import { ValidationFailed } from "./problems.js";

export const DEFAULT_PAGE_SIZE = 100;
export const MAX_PAGE_SIZE = 500;

export const listResponse = <Item extends Schema.Top>(item: Item) =>
  Schema.Struct({ items: Schema.Array(item), nextPageToken: Schema.optionalKey(Schema.String) });

/** Query fields every List accepts. Spread into an endpoint's `query`. */
export const pageQuery = {
  pageSize: Schema.optionalKey(
    Schema.FiniteFromString.check(
      Schema.isInt({ message: "must be a whole number" }),
      Schema.isBetween({ minimum: 1, maximum: MAX_PAGE_SIZE }, { message: `must be between 1 and ${MAX_PAGE_SIZE}` }),
    ),
  ),
  pageToken: Schema.optionalKey(Schema.String),
};

export interface PageRequest {
  readonly pageSize?: number | undefined;
  readonly pageToken?: string | undefined;
}

export interface Page<T> {
  readonly items: ReadonlyArray<T>;
  readonly nextPageToken?: string;
}

const encodePageToken = (offset: number) =>
  btoa(JSON.stringify({ o: offset })).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

/** The offset a token encodes, or null when the token is not one this API issued. */
function decodePageToken(token: string): number | null {
  try {
    const { o } = JSON.parse(atob(token.replace(/-/g, "+").replace(/_/g, "/"))) as { o?: unknown };
    return typeof o === "number" && Number.isInteger(o) && o >= 0 ? o : null;
  } catch {
    return null;
  }
}

const invalidToken = new ValidationFailed({
  detail: "pageToken is not a token this API issued.",
  errors: [{ path: ["query", "pageToken"], message: "is not a valid page token" }],
});

/** One page of an in-memory list. */
export function pageOf<T>(items: ReadonlyArray<T>, request: PageRequest): Effect.Effect<Page<T>, ValidationFailed> {
  const offset = request.pageToken === undefined ? 0 : decodePageToken(request.pageToken);
  if (offset === null) return Effect.fail(invalidToken);
  const end = offset + (request.pageSize ?? DEFAULT_PAGE_SIZE);
  const page = items.slice(offset, end);
  return Effect.succeed(end < items.length ? { items: page, nextPageToken: encodePageToken(end) } : { items: page });
}
