import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * Endpoints still declared the legacy way, in shared/contracts. New endpoints
 * go in AtlasApi (shared/api/atlas.ts). Lower this number when you move or
 * delete legacy routes; never raise it.
 */
const LEGACY_ENDPOINTS = 87;

const contracts = new URL("../contracts/", import.meta.url);

describe("shared/contracts", () => {
  it("only shrinks", () => {
    const declared = readdirSync(contracts)
      .filter((file) => file.endsWith(".ts"))
      .reduce((sum, file) => sum + (readFileSync(new URL(file, contracts), "utf8").match(/\bendpoint\(\{/g)?.length ?? 0), 0);
    expect(
      declared,
      declared > LEGACY_ENDPOINTS
        ? "Add new endpoints to AtlasApi (shared/api/atlas.ts), not shared/contracts."
        : `Legacy routes went down to ${declared}. Lower LEGACY_ENDPOINTS in shared/api/legacy-freeze.test.ts to match.`,
    ).toBe(LEGACY_ENDPOINTS);
  });
});
