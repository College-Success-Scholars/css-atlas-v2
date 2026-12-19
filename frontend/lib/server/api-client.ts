/**
 * @file api-client.ts
 * @module frontend/lib/server
 *
 * Server-only HTTP client for calling the Express backend API.
 * Reads the Supabase JWT from auth cookies, attaches it as an Authorization
 * header, and fetches the requested backend endpoint. Automatically unwraps
 * the { data: ... } envelope that all backend routes return.
 *
 * ## Responsibilities
 * - getAccessToken(): extract JWT from @supabase/ssr chunked auth cookies
 * - callEndpoint(contract, request): the only way server code calls the backend; types come from the contract
 * - backendDownload(path): authenticated binary GET (no JSON unwrap)
 * - callApi(call): typed call to the redesigned API (@css-atlas/shared/api/atlas); replaces callEndpoint as routes move
 *
 * ## What belongs here
 * - The low-level server-side authenticated fetch infrastructure
 *
 * ## What does NOT belong here
 * - Typed endpoint wrappers (those go in lib/server/data.ts)
 * - Client-side fetch logic (that's lib/client/api-client.ts)
 * - Business logic or data transformation
 */
import "server-only";
import { cookies } from "next/headers";
import { Effect, Layer } from "effect";
import { FetchHttpClient, HttpClient, HttpClientRequest } from "effect/http";
import { HttpApiClient } from "effect/http-api";
import { AtlasApi } from "@css-atlas/shared/api/atlas";
import {
  buildBackendRequestUrl,
  DEFAULT_LOCAL_BACKEND_URL,
  logApiError,
  logApiRequest,
  logApiResponse,
  resolveBackendBaseUrl,
} from "@/lib/api-log";
import {
  endpointPath,
  type Endpoint,
  type EndpointOutput,
  type EndpointRequest,
} from "@css-atlas/shared/contract";
import {
  DEV_ACTIVE_PROFILE_COOKIE,
  DEV_ACTIVE_PROFILE_HEADER,
} from "@css-atlas/shared/auth";

const BACKEND_URL = resolveBackendBaseUrl(process.env.BACKEND_URL, DEFAULT_LOCAL_BACKEND_URL);
const BASE64_PREFIX = "base64-";

function getSupabaseProjectRef(): string | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
  if (!url) return null;
  try {
    const hostname = new URL(url).hostname;
    const ref = hostname.split(".")[0];
    return ref || null;
  } catch {
    return null;
  }
}

function getCookieChunkIndex(name: string): number {
  const match = name.match(/\.([0-9]+)$/);
  if (!match) return 0;
  return Number.parseInt(match[1], 10);
}

/**
 * Decode a base64url string (no padding) to a UTF-8 string.
 */
function base64UrlDecode(str: string): string {
  // Convert base64url to standard base64
  let b64 = str.replace(/-/g, "+").replace(/_/g, "/");
  // Add padding
  while (b64.length % 4 !== 0) b64 += "=";
  return Buffer.from(b64, "base64").toString("utf-8");
}

/**
 * Extract the Supabase access token from auth cookies.
 * @supabase/ssr v0.7 stores cookies as "base64-<base64url(json)>",
 * possibly chunked across sb-<ref>-auth-token.0, .1, etc.
 */
async function getAccessToken(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const allCookies = cookieStore.getAll();
    const projectRef = getSupabaseProjectRef();

    // Find Supabase auth token cookies.
    const authCandidates = allCookies
      .filter((c) => c.name.startsWith("sb-") && c.name.includes("-auth-token"))
      .sort((a, b) => a.name.localeCompare(b.name));

    // Select only one cookie family to avoid combining multiple Supabase projects.
    const preferredBase = projectRef ? `sb-${projectRef}-auth-token` : null;
    let authParts = authCandidates;
    if (preferredBase) {
      const matching = authCandidates.filter(
        (c) => c.name === preferredBase || c.name.startsWith(`${preferredBase}.`)
      );
      if (matching.length > 0) {
        authParts = matching;
      }
    }
    authParts = authParts.sort((a, b) => getCookieChunkIndex(a.name) - getCookieChunkIndex(b.name));

    if (authParts.length === 0) return null;

    const raw = authParts.map((c) => c.value).join("");

    // Decode: strip "base64-" prefix, then base64url-decode
    let decoded: string;
    if (raw.startsWith(BASE64_PREFIX)) {
      decoded = base64UrlDecode(raw.substring(BASE64_PREFIX.length));
    } else {
      decoded = raw;
    }

    const session = JSON.parse(decoded);
    return session?.access_token ?? null;
  } catch {
    return null;
  }
}

async function backendFetch<T>(
  path: string,
  options?: { method?: string; body?: unknown }
): Promise<T> {
  const method = options?.method ?? "GET";
  const requestUrl = buildBackendRequestUrl(BACKEND_URL, path);
  const start = Date.now();
  logApiRequest("server", method, requestUrl);

  const token = await getAccessToken();
  const cookieStore = await cookies();
  const devActiveProfile = cookieStore.get(DEV_ACTIVE_PROFILE_COOKIE)?.value ?? null;
  const res = await fetch(requestUrl, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(devActiveProfile ? { [DEV_ACTIVE_PROFILE_HEADER]: devActiveProfile } : {}),
    },
    ...(options?.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
    cache: "no-store",
  });
  const durationMs = Date.now() - start;

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    const message = (err as { error?: string }).error ?? `Backend error: ${res.status}`;
    logApiError("server", method, requestUrl, res.status, message, durationMs);
    throw new Error(message);
  }

  logApiResponse("server", method, requestUrl, res.status, durationMs);
  const json = await res.json();
  // Unwrap { data: ... }
  if (json != null && typeof json === "object" && "data" in json) {
    return json.data as T;
  }
  return json as T;
}

/**
 * Call a contract-backed endpoint. The path, method, request shape and return
 * type all come from the contract in @css-atlas/shared/contracts/*, so there
 * is nothing to restate here or in lib/types.
 */
type RequestArgs<E extends Endpoint> =
  Record<string, never> extends EndpointRequest<E> ? [request?: EndpointRequest<E>] : [request: EndpointRequest<E>];

export async function callEndpoint<E extends Endpoint>(contract: E, ...[request]: RequestArgs<E>): Promise<EndpointOutput<E>> {
  const { params, query, body } = (request ?? {}) as { params?: unknown; query?: unknown; body?: unknown };
  return backendFetch<EndpointOutput<E>>(endpointPath(contract, { params, query }), {
    method: contract.method,
    ...(contract.method === "GET" ? {} : { body: body ?? {} }),
  });
}

/**
 * Fetch a contract-backed download (e.g. a PDF export) and return the raw
 * Response, so a route handler can stream it or forward its error status.
 */
export async function downloadEndpoint<E extends Endpoint>(contract: E, ...[request]: RequestArgs<E>): Promise<Response> {
  const { params, query } = (request ?? {}) as { params?: unknown; query?: unknown };
  return backendDownload(endpointPath(contract, { params, query }));
}

/** Authenticated binary GET. Forwards non-OK responses so callers can proxy status. */
async function backendDownload(path: string): Promise<Response> {
  const requestUrl = buildBackendRequestUrl(BACKEND_URL, path);
  const start = Date.now();
  logApiRequest("server", "GET", requestUrl);

  const token = await getAccessToken();
  const cookieStore = await cookies();
  const devActiveProfile = cookieStore.get(DEV_ACTIVE_PROFILE_COOKIE)?.value ?? null;
  const res = await fetch(requestUrl, {
    method: "GET",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(devActiveProfile ? { [DEV_ACTIVE_PROFILE_HEADER]: devActiveProfile } : {}),
    },
    cache: "no-store",
  });
  const durationMs = Date.now() - start;

  if (!res.ok) {
    const err = await res.clone().json().catch(() => ({ error: res.statusText }));
    const message = (err as { error?: string }).error ?? `Backend error: ${res.status}`;
    logApiError("server", "GET", requestUrl, res.status, message, durationMs);
    return res;
  }

  logApiResponse("server", "GET", requestUrl, res.status, durationMs);
  return res;
}

export type AtlasClient = HttpApiClient.ForApi<typeof AtlasApi>;

/** The `detail` or `title` of a problem response, else the error's own message. */
function describeFailure(error: unknown): string {
  if (error && typeof error === "object") {
    const problem = error as { detail?: unknown; title?: unknown; message?: unknown };
    for (const text of [problem.detail, problem.title, problem.message]) if (typeof text === "string" && text) return text;
  }
  return String(error);
}

/**
 * Call the redesigned API with a client derived from AtlasApi, so paths,
 * inputs and outputs come from @css-atlas/shared/api and nothing is restated.
 * A problem response rejects with an Error carrying its `detail`.
 *
 *   const { items } = await callApi((api) => api.events.list({ query: { until } }))
 */
export async function callApi<A, E>(call: (api: AtlasClient) => Effect.Effect<A, E>): Promise<A> {
  const token = await getAccessToken();
  const devActiveProfile = (await cookies()).get(DEV_ACTIVE_PROFILE_COOKIE)?.value ?? null;
  const headers: Record<string, string> = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(devActiveProfile ? { [DEV_ACTIVE_PROFILE_HEADER]: devActiveProfile } : {}),
  };
  const program = HttpApiClient.make(AtlasApi, {
    baseUrl: BACKEND_URL.replace(/\/+$/, ""),
    transformClient: HttpClient.mapRequest(HttpClientRequest.setHeaders(headers)),
  }).pipe(
    Effect.flatMap(call),
    Effect.mapError((error) => new Error(describeFailure(error))),
    Effect.provide(
      Layer.merge(FetchHttpClient.layer, Layer.succeed(FetchHttpClient.RequestInit, { cache: "no-store" })),
    ),
  );
  return Effect.runPromise(program);
}
