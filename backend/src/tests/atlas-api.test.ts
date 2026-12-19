import express from "express";
import request from "supertest";
import type { AddressInfo } from "node:net";
import { Effect } from "effect";
import { FetchHttpClient, HttpClient, HttpClientRequest } from "effect/http";
import { HttpApiClient } from "effect/http-api";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AtlasApi } from "@css-atlas/shared/api/atlas";
import { isAllowed } from "@css-atlas/shared/api/policy";

const auth = vi.hoisted(() => ({ authenticateToken: vi.fn() }));
vi.mock("../middleware/auth.middleware.js", () => auth);

import { atlasApiRouter } from "../http/atlas-api.js";

const event = (uid: string, start: string, end: string) =>
  ["BEGIN:VEVENT", `UID:${uid}`, `SUMMARY:${uid}`, `DTSTART:${start}`, `DTEND:${end}`, "END:VEVENT"];
const FEED = [
  "BEGIN:VCALENDAR",
  ...event("first", "20991201T230000Z", "20991202T010000Z"),
  ...event("second", "20991203T230000Z", "20991204T010000Z"),
  ...event("third", "20991205T230000Z", "20991206T010000Z"),
  "END:VCALENDAR",
].join("\r\n");

function signedIn(appRole: string | null = null) {
  auth.authenticateToken.mockResolvedValue({
    authUser: { id: "u-1", email: "ada@umd.edu" },
    profile: { id: "u-1", app_role: appRole, student_id: "123" },
    realProfile: { id: "u-1", app_role: appRole, student_id: "123" },
    activeTestProfileId: null,
    isActingAsTestProfile: false,
  });
}

const realFetch = globalThis.fetch;
const app = express().use(express.json()).use(atlasApiRouter());
const get = (path: string) => request(app).get(path).set("Authorization", "Bearer token");
const WINDOW = "since=2099-11-01&until=2099-12-31";

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal("fetch", vi.fn(async () => new Response(FEED)));
});

describe("GET /api/events", () => {
  it("answers 401 as a problem without a valid token", async () => {
    auth.authenticateToken.mockResolvedValue(null);
    const res = await get(`/api/events?${WINDOW}`);
    expect(res.status).toBe(401);
    expect(res.headers["content-type"]).toContain("application/problem+json");
    expect(res.body).toMatchObject({ type: "https://cssatlas.org/problems/unauthenticated", status: 401 });
  });

  it("lists events in the window as items, camelCase, soonest first", async () => {
    signedIn();
    const res = await get(`/api/events?${WINDOW}`);
    expect(res.status).toBe(200);
    expect(res.body.nextPageToken).toBeUndefined();
    expect(res.body.items.map((item: { title: string }) => item.title)).toEqual(["first", "second", "third"]);
    expect(res.body.items[0]).toEqual({
      id: "first/2099-12-01T23:00:00.000Z",
      title: "first",
      startTime: "2099-12-01T23:00:00.000Z",
      endTime: "2099-12-02T01:00:00.000Z",
      allDay: false,
      location: null,
      link: null,
    });
  });

  it("pages with an opaque token, and the last page has none", async () => {
    signedIn();
    const first = await get(`/api/events?${WINDOW}&pageSize=2`);
    expect(first.body.items).toHaveLength(2);
    const last = await get(`/api/events?${WINDOW}&pageSize=2&pageToken=${first.body.nextPageToken}`);
    expect(last.body).toEqual({ items: [expect.objectContaining({ title: "third" })] });
  });

  it("reads a date as midnight in the program's time zone", async () => {
    signedIn();
    const res = await get("/api/events?since=2099-12-03&until=2099-12-04");
    expect(res.body.items.map((item: { title: string }) => item.title)).toEqual(["second"]);
  });

  it.each([
    ["an unknown query parameter", `${WINDOW}&kind=x`, ["query", "kind"]],
    ["a malformed timestamp", "since=yesterday", ["query", "since"]],
    ["a page size over the maximum", `${WINDOW}&pageSize=501`, ["query", "pageSize"]],
  ])("rejects %s with a 400 problem naming it", async (_case, query, path) => {
    signedIn();
    const res = await get(`/api/events?${query}`);
    expect(res.status).toBe(400);
    expect(res.headers["content-type"]).toContain("application/problem+json");
    expect(res.body.errors).toEqual([expect.objectContaining({ path })]);
  });

  it.each([
    ["since after until", "since=2099-12-31&until=2099-11-01", ["query", "until"]],
    ["a token it never issued", `${WINDOW}&pageToken=nope`, ["query", "pageToken"]],
  ])("rejects %s as validation-failed", async (_case, query, path) => {
    signedIn();
    const res = await get(`/api/events?${query}`);
    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ type: "https://cssatlas.org/problems/validation-failed", errors: [{ path }] });
  });
});

describe("the client derived from AtlasApi", () => {
  it("encodes Date filters and decodes the page", async () => {
    signedIn();
    const server = app.listen(0);
    const { port } = server.address() as AddressInfo;
    try {
      const list = HttpApiClient.make(AtlasApi, {
        baseUrl: `http://127.0.0.1:${port}`,
        transformClient: HttpClient.mapRequest(HttpClientRequest.bearerToken("token")),
      }).pipe(
        Effect.flatMap((api) =>
          api.events.list({ query: { since: new Date("2099-12-03T05:00:00Z"), until: new Date("2099-12-04T05:00:00Z") } }),
        ),
        Effect.provide(FetchHttpClient.layer),
        // The calendar feed is stubbed on globalThis.fetch; the client needs the real one.
        Effect.provideService(FetchHttpClient.Fetch, realFetch),
      );
      const page = await Effect.runPromise(list);
      expect(page.items.map((item) => item.title)).toEqual(["second"]);
    } finally {
      server.close();
    }
  });
});

describe("policy", () => {
  it("denies a method with no row", () => {
    expect(isAllowed("events.delete", "ADMIN")).toBe(false);
  });

  it("lets every signed-in member list events", () => {
    expect(isAllowed("events.list", "SCHOLAR")).toBe(true);
  });
});
