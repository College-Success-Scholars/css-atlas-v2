import type { DirectoryPerson } from "@css-atlas/shared/contracts/users";

/**
 * Directory pins live in this browser, one list per signed-in user. Each pin
 * keeps a snapshot of the row so pinned people show up whatever the current
 * search, filters or page; snapshots refresh whenever the person is loaded.
 */
const STORAGE_PREFIX = "directory:pins:";

function isDirectoryPerson(value: unknown): value is DirectoryPerson {
  if (!value || typeof value !== "object") return false;
  const person = value as Record<string, unknown>;
  return typeof person.id === "string" && typeof person.name === "string" && Array.isArray(person.teams);
}

/** The stored JSON for this viewer's pins, or null when there is none or storage is blocked. */
export function readRawPins(viewerId: string): string | null {
  try {
    return localStorage.getItem(STORAGE_PREFIX + viewerId);
  } catch {
    return null;
  }
}

export function parsePins(raw: string | null): DirectoryPerson[] {
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(isDirectoryPerson) : [];
  } catch {
    return [];
  }
}

export function readPins(viewerId: string): DirectoryPerson[] {
  return parsePins(readRawPins(viewerId));
}

/** False when storage is full or blocked. */
export function writePins(viewerId: string, pins: DirectoryPerson[]): boolean {
  try {
    localStorage.setItem(STORAGE_PREFIX + viewerId, JSON.stringify(pins));
    return true;
  } catch {
    return false;
  }
}

export function togglePin(pins: DirectoryPerson[], person: DirectoryPerson): DirectoryPerson[] {
  return pins.some((pin) => pin.id === person.id)
    ? pins.filter((pin) => pin.id !== person.id)
    : [...pins, person];
}

/** Swaps in fresher rows for pinned people; returns `pins` itself when nothing changed. */
export function refreshPins(pins: DirectoryPerson[], seen: ReadonlyArray<DirectoryPerson>): DirectoryPerson[] {
  if (pins.length === 0 || seen.length === 0) return pins;
  const latest = new Map(seen.map((person) => [person.id, person]));
  let changed = false;
  const next = pins.map((pin) => {
    const fresh = latest.get(pin.id);
    if (!fresh || JSON.stringify(fresh) === JSON.stringify(pin)) return pin;
    changed = true;
    return fresh;
  });
  return changed ? next : pins;
}

export function sortPins(pins: ReadonlyArray<DirectoryPerson>, sort: "asc" | "desc"): DirectoryPerson[] {
  const sorted = [...pins].sort((a, b) => a.name.localeCompare(b.name));
  return sort === "desc" ? sorted.reverse() : sorted;
}
