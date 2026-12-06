import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  /** Terminal result per table. */
  results: {} as Record<string, { data: unknown; error: unknown }>,
}));

vi.mock("../supabase/client.js", () => ({
  getSupabaseClient: () => ({
    from: (table: string) => {
      const result = () => mocks.results[table] ?? { data: null, error: null };
      const builder = {
        select: () => builder,
        eq: () => builder,
        order: () => builder,
        maybeSingle: async () => result(),
        then: (resolve: (value: unknown) => unknown) => resolve(result()),
      };
      return builder;
    },
  }),
}));

import { listTestProfiles, resolveEffectiveProfile } from "../services/dev-profile.service.js";
import { DEV_ACTIVE_PROFILE_HEADER } from "@css-atlas/shared/auth";
import type { ProfilesRow } from "../models/user.model.js";

const ADMIN_ID = "6f1c2d3e-4a5b-4c6d-8e7f-8091a2b3c4d5";

const admin = {
  id: ADMIN_ID,
  student_id: "113610431",
  program_role: "Program Administrator",
  app_role: "developer",
  first_name: "Jo",
  last_name: "Admin",
  cohort: 2014,
  fd_required: 0,
  ss_required: 0,
  teams: [],
  majors: ["Biology"],
  mentee_count: null,
  user_roster: { mentee_uids: ["117000002"], mentee_count: 1 },
};

const developer = {
  id: "auth-dev-1",
  app_role: "developer",
  program_role: "Scholar",
  first_name: "Dev",
  last_name: "Eloper",
  student_id: "117000001",
} as unknown as ProfilesRow;

beforeEach(() => {
  mocks.results = {};
});

describe("view as a Program Administrator", () => {
  it("lists Program Administrators ahead of test personas", async () => {
    mocks.results.profiles = { data: [admin], error: null };
    mocks.results.dev_test_profiles = { data: [{ id: "persona-1", label: "Scholar persona", roster_uid: "1" }], error: null };

    const labels = (await listTestProfiles()).map((p) => p.label);

    expect(labels).toEqual(["Jo Admin · Program Administrator", "Scholar persona"]);
  });

  it("acts as the administrator's own roster identity", async () => {
    mocks.results.profiles = { data: admin, error: null };

    const result = await resolveEffectiveProfile({ [DEV_ACTIVE_PROFILE_HEADER]: ADMIN_ID }, developer);

    expect(result.isActingAsTestProfile).toBe(true);
    expect(result.profile).toMatchObject({
      id: "auth-dev-1",
      student_id: "113610431",
      program_role: "Program Administrator",
      first_name: "Jo",
      majors: ["Biology"],
      mentee_uids: ["117000002"],
    });
  });
});
