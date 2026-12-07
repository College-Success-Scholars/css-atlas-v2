/**
 * @file use-viewed-opportunities.ts
 * @module frontend/hooks
 *
 * Which opportunities this browser has opened, so the board can dim them as
 * "Viewed". Kept in localStorage only: nothing about what a scholar looked at
 * leaves the device (the board does not track applications).
 */
"use client";

import { useCallback, useSyncExternalStore } from "react";

const KEY = "opportunities:viewed";
/** Enough for every post on the board many times over; oldest drop off first. */
const MAX_REMEMBERED = 500;
const NONE: readonly number[] = [];

const listeners = new Set<() => void>();
let cache: { raw: string | null; ids: readonly number[] } = { raw: null, ids: NONE };

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function read(): readonly number[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return cache.ids;
  }
  if (raw === cache.raw) return cache.ids;
  let ids: readonly number[] = NONE;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    ids = Array.isArray(parsed) ? parsed.filter((id): id is number => typeof id === "number") : NONE;
  } catch {
    ids = NONE;
  }
  cache = { raw, ids };
  return ids;
}

export function useViewedOpportunities() {
  const viewed = useSyncExternalStore(subscribe, read, () => NONE);
  const markViewed = useCallback((id: number) => {
    const current = read();
    if (current.includes(id)) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify([...current, id].slice(-MAX_REMEMBERED)));
    } catch {
      // Storage full or blocked: the post just won't show as viewed.
    }
    for (const listener of listeners) listener();
  }, []);
  return { viewed, markViewed };
}
