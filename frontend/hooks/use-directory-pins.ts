/**
 * @file use-directory-pins.ts
 * @module frontend/hooks
 *
 * This viewer's Directory pins, kept in this browser's localStorage.
 *
 * ## Responsibilities
 * - Read pins through `useSyncExternalStore`, so the server render and the
 *   first hydrated render report `loaded: false` instead of "no pins"
 * - Save toggles and refreshed snapshots back to storage
 *
 * ## What does NOT belong here
 * - Pin list rules (toggle, refresh, sort) — those are in lib/directory-pins.ts
 */
"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import type { DirectoryPerson } from "@css-atlas/shared/contracts/users";
import { parsePins, readRawPins, refreshPins, togglePin, writePins } from "@/lib/directory-pins";

const NO_PINS: DirectoryPerson[] = [];
/** Signed-out viewers have nowhere to save pins; theirs last until the page reloads. */
const ANONYMOUS = "";

const listeners = new Set<() => void>();
/** Parsed pins per viewer, reused while the stored JSON is unchanged so snapshots stay stable. */
const parsed = new Map<string, { raw: string | null; people: DirectoryPerson[] }>();
/** Pins that couldn't be saved (no viewer, or storage full or blocked). */
const unsaved = new Map<string, DirectoryPerson[]>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function currentPins(viewerId: string): DirectoryPerson[] {
  const held = unsaved.get(viewerId);
  if (held) return held;
  if (viewerId === ANONYMOUS) return NO_PINS;
  const raw = readRawPins(viewerId);
  const cached = parsed.get(viewerId);
  if (cached && cached.raw === raw) return cached.people;
  const people = parsePins(raw);
  parsed.set(viewerId, { raw, people });
  return people;
}

function savePins(viewerId: string, people: DirectoryPerson[]) {
  if (viewerId !== ANONYMOUS && writePins(viewerId, people)) unsaved.delete(viewerId);
  else unsaved.set(viewerId, people);
  for (const listener of listeners) listener();
}

/**
 * This viewer's pins. `loaded` stays false until storage has been read, so
 * callers can wait for it instead of treating the first render as "no pins".
 */
export function useDirectoryPins(viewerId: string | null) {
  const key = viewerId ?? ANONYMOUS;
  const stored = useSyncExternalStore(
    subscribe,
    () => currentPins(key),
    () => null,
  );
  const people = stored ?? NO_PINS;

  const toggle = useCallback((person: DirectoryPerson) => {
    savePins(key, togglePin(currentPins(key), person));
  }, [key]);

  const refresh = useCallback((seen: ReadonlyArray<DirectoryPerson>) => {
    const current = currentPins(key);
    const next = refreshPins(current, seen);
    if (next !== current) savePins(key, next);
  }, [key]);

  const pinnedIds = useMemo(() => new Set(people.map((person) => person.id)), [people]);

  return { pinned: people, pinnedIds, loaded: stored !== null, toggle, refresh };
}
