/**
 * @file use-route-commits.ts
 * @module frontend/hooks
 *
 * Tells the page-switch timer each time React has rendered a new pathname or
 * query string. Effects run after commit, so this is the moment the new page
 * is on screen (possibly still showing loading skeletons).
 */
"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { markRouteCommitted } from "@/lib/page-switch-timer";

export function useRouteCommits(): void {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  useEffect(() => {
    markRouteCommitted();
  }, [pathname, search]);
}
