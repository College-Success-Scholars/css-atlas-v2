"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DevTestClient } from "@/app/dev/dev-test-client";
import { me, type DevMe } from "@css-atlas/shared/contracts/dev";
import { callEndpoint } from "@/lib/client/api-client";

export default function DevPage() {
  const [user, setUser] = useState<DevMe["user"] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    callEndpoint(me)
      .then((result) => {
        if (result.ok) setUser(result.data.user);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="container mx-auto max-w-4xl space-y-8 py-12">
      <div>
        <h1 className="text-2xl font-bold">Dev Tools</h1>
        <p className="text-muted-foreground mt-1">
          Test server functions on the client. Only visible to developers.
        </p>
        <p className="text-muted-foreground mt-2 text-sm">
          {loading
            ? "Loading…"
            : `Logged in as: ${user?.email ?? "No user found"}`}
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <Link
          href="/dev/session-logs"
          className="text-primary hover:underline text-sm font-medium"
        >
          Session Logs Test →
        </Link>
        <Link
          href="/dev/session-records"
          className="text-primary hover:underline text-sm font-medium"
        >
          Session Records (retired) →
        </Link>
        <Link
          href="/dev/traffic"
          className="text-primary hover:underline text-sm font-medium"
        >
          Traffic →
        </Link>
        <Link
          href="/dev/form-logs"
          className="text-primary hover:underline text-sm font-medium"
        >
          Form Logs Test →
        </Link>
        <Link
          href="/dev/profiles"
          className="text-primary hover:underline text-sm font-medium"
        >
          Profile Test →
        </Link>
        <Link
          href="/dev/freshman-grades"
          className="text-primary hover:underline text-sm font-medium"
        >
          Freshman and sophomore grades (FD / SS / WAHF) →
        </Link>
        <Link
          href="/dev/performance"
          className="text-primary hover:underline text-sm font-medium"
        >
          Performance (API, Web Vitals, slow queries, usage) →
        </Link>
        <Link
          href="/dev/schedule-views"
          className="text-primary hover:underline text-sm font-medium"
        >
          FD/SS Schedule Views →
        </Link>
      </div>

      <DevTestClient />
    </div>
  );
}
