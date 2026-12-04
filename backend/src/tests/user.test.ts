import request from "supertest";
import { describe, it, expect } from "vitest";
import { validate } from "@css-atlas/shared/contract";
import { getScholarNames, teamLeaderRow } from "@css-atlas/shared/contracts/users";
import { app } from "../app.js";

describe("User routes — auth gating", () => {
  it("GET /api/users/memo-users returns 401 without token", async () => {
    const res = await request(app).get("/api/users/memo-users");
    expect(res.status).toBe(401);
  });

  it("GET /api/users/directory returns 401 without token", async () => {
    const res = await request(app).get("/api/users/directory");
    expect(res.status).toBe(401);
  });

  it("GET /api/daily-activity/minutes returns 401 without token", async () => {
    const res = await request(app).get("/api/daily-activity/minutes?menteeUid=1&weekNum=1&logSource=front_desk");
    expect(res.status).toBe(401);
  });

  it("GET /api/traffic/entry-count/1 returns 401 without token", async () => {
    const res = await request(app).get("/api/traffic/entry-count/1");
    expect(res.status).toBe(401);
  });

  it("GET /api/form-logs/mcf/week/1/with-late returns 401 without token", async () => {
    const res = await request(app).get("/api/form-logs/mcf/week/1/with-late");
    expect(res.status).toBe(401);
  });
});

describe("User routes — scholar names", () => {
  it("POST /api/users/scholar-names returns 401 without token", async () => {
    const res = await request(app).post("/api/users/scholar-names").send({ uids: ["201"] });
    expect(res.status).toBe(401);
  });

  it("answers names keyed by Scholar ID", () => {
    expect(validate(getScholarNames.output, { "201": "Ava Thompson" })).toEqual({ ok: true, data: { "201": "Ava Thompson" } });
    expect(validate(getScholarNames.output, { "201": 7 }).ok).toBe(false);
  });
});

describe("team-leaders contract", () => {
  // The Directory's team leader popup reads mentee_uids; validation drops any field the schema leaves out.
  it("keeps each team leader's mentee UIDs", () => {
    const row = {
      uid: "111", first_name: "Jordan", last_name: "Ellis", cohort: 2024, program_role: "Team Leader",
      fd_required: null, ss_required: null, status: "enrolled", mentee_count: 2, mentee_uids: ["201", "202"],
    };
    const result = validate(teamLeaderRow, row);
    expect(result.ok && result.data.mentee_uids).toEqual(["201", "202"]);
  });
});
