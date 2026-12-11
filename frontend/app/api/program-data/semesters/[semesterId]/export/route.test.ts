import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const downloadEndpoint = vi.fn();

vi.mock("@/lib/server/api-client", () => ({ downloadEndpoint }));

const request = new NextRequest(new URL("http://localhost/api/program-data/semesters/2/export"));
const context = { params: Promise.resolve({ semesterId: "2" }) };

describe("GET /api/program-data/semesters/:semesterId/export", () => {
  beforeEach(() => {
    downloadEndpoint.mockReset();
  });

  it("forwards the backend zip and filename for that semester", async () => {
    downloadEndpoint.mockResolvedValue(
      new Response("zip-bytes", {
        status: 200,
        headers: {
          "Content-Type": "application/zip",
          "Content-Disposition": 'attachment; filename="css-program-health-fall-2026-2026-12-11.zip"',
        },
      }),
    );
    const { GET } = await import("./route");
    const response = await GET(request, context);
    expect(downloadEndpoint).toHaveBeenCalledWith(
      expect.objectContaining({ path: "/api/program-data/semesters/:semesterId/export" }),
      { params: { semesterId: "2" } },
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("application/zip");
    expect(response.headers.get("Content-Disposition")).toContain("css-program-health-fall-2026");
    expect(response.headers.get("Cache-Control")).toBe("no-store, max-age=0");
    expect(await response.text()).toBe("zip-bytes");
  });

  it("answers 503 when the backend cannot be reached", async () => {
    downloadEndpoint.mockRejectedValue(new Error("offline"));
    const { GET } = await import("./route");
    const response = await GET(request, context);
    expect(response.status).toBe(503);
  });
});
