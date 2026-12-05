"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Filter, Pin, Search } from "lucide-react";
import { callEndpoint } from "@/lib/client/api-client";
import {
  getDirectory,
  getDirectoryFacets,
  getTeamLeaders,
  type DirectoryFacets,
  type DirectoryPagination,
  type DirectoryPerson,
  type DirectoryResponse,
} from "@css-atlas/shared/contracts/users";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  activeFilterCount,
  directoryMenteePath,
  directoryQuery,
  directoryTeamLeaderFor,
  initialDirectoryState,
  teamLeadersByUid,
  type DirectoryFilters,
  type DirectoryState,
  type DirectoryTeamLeader,
} from "./directory-state";
import { Avatar, teamBadgeClassName } from "./directory-person-badges";
import { useDirectoryPins } from "@/hooks/use-directory-pins";
import { sortPins } from "@/lib/directory-pins";
import { directoryTeamFilterOptions, directoryTeamPresentationFor } from "./directory-team-presentation";
import { TeamLeaderFormsPopup, type TeamLeaderSelection } from "./team-leader-forms-popup";

const PAGE_SIZE = 10;
const ALL_VALUE = "all";

const emptyFacets: DirectoryFacets = { teams: [], programRoles: [], cohorts: [] };

const LARGE_GROUP_THRESHOLD = 50;

/** Shared column template so the header row and every person row line up. */
const DIRECTORY_GRID_COLS = "grid-cols-[minmax(11rem,1.4fr)_4.5rem_minmax(13rem,1.2fr)_minmax(11rem,1fr)_1.5rem]";
/** Fits the 44px pin button beside every row and its header. */
const PIN_COLUMN = "w-14 shrink-0";
/** Grid columns plus the pin column; narrower viewports scroll sideways. */
const DIRECTORY_MIN_WIDTH = "min-w-[50rem]";
const PINNED_ACCENT = "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300";

/** Long enough that a double-click can select a UID before the row opens the profile. */
const ROW_OPEN_DELAY_MS = 300;

function textIsSelected(): boolean {
  const selection = window.getSelection();
  return Boolean(selection && !selection.isCollapsed && selection.toString().length > 0);
}

function rowClickOpensProfile(event: MouseEvent): boolean {
  return event.detail === 1 && !textIsSelected();
}

function TeamAndRole({ person }: { person: DirectoryPerson }) {
  return (
    <div className="min-w-0 cursor-text">
      {person.teams.length ? (
        <div className="flex flex-wrap gap-1">
          {person.teams.map((team) => (
            <Badge key={team} variant="outline" className={teamBadgeClassName(team)}>
                {directoryTeamPresentationFor(team).label}
            </Badge>
          ))}
        </div>
      ) : (
        <Badge variant="secondary">Unassigned</Badge>
      )}
      <p className="mt-1 truncate text-xs text-muted-foreground">{person.programRole ?? "No role assigned"}</p>
    </div>
  );
}

function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

function FacetSelect({
  label,
  placeholder,
  value,
  options,
  onChange,
  triggerClassName,
}: {
  label: string;
  placeholder: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  triggerClassName: string;
}) {
  return (
    <label className="grid min-w-0 gap-1.5 text-sm font-medium">
      <span className="sr-only">{label}</span>
      <Select value={value || ALL_VALUE} onValueChange={(next) => onChange(next === ALL_VALUE ? "" : next)}>
        <SelectTrigger className={triggerClassName}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_VALUE}>{placeholder}</SelectItem>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </label>
  );
}

/**
 * "stacked" renders a full-width, one-per-row grid for the mobile filters sheet.
 * "inline" renders an equal-width row of three for the desktop toolbar.
 */
function DirectoryFiltersForm({
  filters,
  facets,
  onChange,
  layout = "stacked",
}: {
  filters: DirectoryFilters;
  facets: DirectoryFacets;
  onChange: (filters: DirectoryFilters) => void;
  layout?: "stacked" | "inline";
}) {
  const triggerClassName = `${layout === "inline" ? "" : "h-11 "}w-full min-w-0 *:data-[slot=select-value]:block *:data-[slot=select-value]:min-w-0 *:data-[slot=select-value]:truncate`;
  const fields = (
    <>
      <FacetSelect
        label="Team"
        placeholder="All teams"
        value={filters.team}
        options={directoryTeamFilterOptions(facets.teams)}
        onChange={(team) => onChange({ ...filters, team })}
        triggerClassName={triggerClassName}
      />
      <FacetSelect
        label="Program role"
        placeholder="All program roles"
        value={filters.programRole}
        options={facets.programRoles.map((value) => ({ value, label: value }))}
        onChange={(programRole) => onChange({ ...filters, programRole })}
        triggerClassName={triggerClassName}
      />
      <FacetSelect
        label="Cohort"
        placeholder="All cohorts"
        value={filters.cohort}
        options={facets.cohorts.map(String).map((value) => ({ value, label: value }))}
        onChange={(cohort) => onChange({ ...filters, cohort })}
        triggerClassName={triggerClassName}
      />
    </>
  );
  if (layout === "inline") {
    return <div className="hidden min-w-0 flex-1 grid-cols-3 gap-2 md:grid">{fields}</div>;
  }
  return <div className="grid gap-3 sm:grid-cols-3">{fields}</div>;
}

/** Segmented "Flat list / By team" control, styled as tabs. */
function ViewTabs({ view, onChange }: { view: DirectoryState["view"]; onChange: (view: DirectoryState["view"]) => void }) {
  const options = [
    { value: "flat", label: "Flat list" },
    { value: "grouped", label: "By team" },
  ] as const;
  return (
    <div role="group" aria-label="Directory view" className="inline-flex h-9 shrink-0 items-center rounded-md bg-muted p-[3px] text-muted-foreground">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={view === option.value}
          onClick={() => onChange(option.value)}
          className="h-full cursor-pointer rounded-sm px-2.5 text-xs font-medium whitespace-nowrap transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm sm:px-3 sm:text-sm"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function directoryMembers(response: DirectoryResponse): ReadonlyArray<DirectoryPerson> {
  return response.view === "flat" ? response.members : response.groups.flatMap((group) => group.members);
}

function PinButton({ person, pinned, onToggle }: { person: DirectoryPerson; pinned: boolean; onToggle: (person: DirectoryPerson) => void }) {
  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-pressed={pinned}
      aria-label={`${pinned ? "Unpin" : "Pin"} ${person.name}`}
      onClick={() => onToggle(person)}
      className={`size-11 cursor-pointer ${pinned ? PINNED_ACCENT : "text-muted-foreground"}`}
    >
      <Pin className={pinned ? "fill-current" : undefined} aria-hidden="true" />
    </Button>
  );
}

function DirectoryHeaderRow() {
  return (
    <div className="flex items-center border-b">
      <div className={`grid min-w-0 flex-1 items-center gap-4 px-3 py-2 text-xs font-medium uppercase tracking-wide text-muted-foreground ${DIRECTORY_GRID_COLS}`}>
        <span>Name</span><span>Cohort</span><span>Contact</span><span>Team &amp; role</span><span />
      </div>
      <span className={PIN_COLUMN}><span className="sr-only">Pin</span></span>
    </div>
  );
}

function DirectoryRow({
  person,
  onOpen,
  pinned,
  onTogglePin,
}: {
  person: DirectoryPerson;
  onOpen: (person: DirectoryPerson) => void;
  pinned: boolean;
  onTogglePin: (person: DirectoryPerson) => void;
}) {
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (openTimer.current) clearTimeout(openTimer.current);
  }, []);

  return (
    <div className="flex items-center border-b">
      <div
        role="button"
        tabIndex={0}
        className={`group grid min-h-11 min-w-0 flex-1 cursor-pointer select-text items-center gap-4 border-l-4 border-l-transparent px-3 py-3 text-left transition-colors hover:border-l-primary hover:bg-muted/60 focus-visible:border-l-primary focus-visible:bg-muted/60 focus-visible:outline-none ${DIRECTORY_GRID_COLS}`}
        onClick={(event) => {
          if (openTimer.current) clearTimeout(openTimer.current);
          if (!rowClickOpensProfile(event)) return;
          openTimer.current = setTimeout(() => {
            openTimer.current = null;
            if (!textIsSelected()) onOpen(person);
          }, ROW_OPEN_DELAY_MS);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onOpen(person);
          }
        }}
      >
        <span className="flex min-w-0 items-center gap-3">
          <Avatar name={person.name} />
          <span className="min-w-0 cursor-text">
            <span className="block truncate font-medium">{person.name}</span>
            <span className="block truncate text-xs text-muted-foreground">{person.uid ?? "—"}</span>
          </span>
        </span>
        <span className="cursor-text text-sm text-muted-foreground">{person.cohort ?? "—"}</span>
        <span className="min-w-0 cursor-text">
          <span className="block truncate text-sm text-muted-foreground">{person.email ?? "No contact listed"}</span>
          {person.phoneNumber && <span className="block truncate text-xs text-muted-foreground">{person.phoneNumber}</span>}
        </span>
        <TeamAndRole person={person} />
        <ChevronRight className="size-4 shrink-0 justify-self-end text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
      </div>
      <span className={`${PIN_COLUMN} flex justify-center`}>
        <PinButton person={person} pinned={pinned} onToggle={onTogglePin} />
      </span>
    </div>
  );
}

function Pager({
  pagination,
  currentPage,
  onPrevious,
  onNext,
}: {
  pagination: DirectoryPagination;
  currentPage: number;
  onPrevious: () => void;
  onNext: () => void;
}) {
  const totalPages = Math.max(1, Math.ceil(pagination.total / PAGE_SIZE));
  return (
    <div className="flex flex-col gap-2 border-t pt-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
      <span>{pagination.range.start}-{pagination.range.end} of {pagination.total}</span>
      <div className="flex items-center gap-3">
        <span>Page {currentPage} of {totalPages}</span>
        <div className="flex gap-2">
          <Button className="min-h-11 min-w-11" variant="outline" size="icon" disabled={currentPage <= 1} onClick={onPrevious} aria-label="Previous page">
            <ChevronRight className="rotate-180" />
          </Button>
          <Button className="min-h-11 min-w-11" variant="outline" size="icon" disabled={!pagination.nextCursor} onClick={onNext} aria-label="Next page">
            <ChevronRight />
          </Button>
        </div>
      </div>
    </div>
  );
}

/** Advances or rewinds a cursor-paginated view's history stack. */
function useCursorPagination() {
  const [cursors, setCursors] = useState<string[]>([]);
  const currentCursor = cursors.at(-1) ?? null;
  const currentPage = cursors.length + 1;

  const goNext = (nextCursor: string | null) => {
    if (!nextCursor) return null;
    setCursors((prev) => [...prev, nextCursor]);
    return nextCursor;
  };
  const goPrevious = () => {
    if (cursors.length === 0) return null;
    const next = cursors.slice(0, -1);
    setCursors(next);
    return next.at(-1) ?? null;
  };
  const reset = () => setCursors([]);

  return { currentCursor, currentPage, goNext, goPrevious, reset };
}

/** Cursor history per expanded team group, keyed by team name. Plain state (not per-group hooks) since the set of teams is dynamic. */
function useGroupCursorPagination() {
  const [byTeam, setByTeam] = useState<Record<string, string[]>>({});

  const currentCursor = (team: string) => byTeam[team]?.at(-1) ?? null;
  const currentPage = (team: string) => (byTeam[team]?.length ?? 0) + 1;
  const goNext = (team: string, nextCursor: string | null) => {
    if (!nextCursor) return null;
    setByTeam((prev) => ({ ...prev, [team]: [...(prev[team] ?? []), nextCursor] }));
    return nextCursor;
  };
  const goPrevious = (team: string) => {
    const cursors = byTeam[team] ?? [];
    if (cursors.length === 0) return null;
    const next = cursors.slice(0, -1);
    setByTeam((prev) => ({ ...prev, [team]: next }));
    return next.at(-1) ?? null;
  };
  const reset = () => setByTeam({});

  return { currentCursor, currentPage, goNext, goPrevious, reset };
}

type DirectoryDashboardProps = {
  /** Server-checked team_leader+ gate; viewers below it never get the team leader forms popup. */
  canViewTeamLeaderForms?: boolean;
  /** Signed-in user whose pins this browser keeps; null leaves pins unsaved. */
  viewerId?: string | null;
};

export function DirectoryDashboard({ canViewTeamLeaderForms = false, viewerId = null }: DirectoryDashboardProps) {
  const router = useRouter();
  const [state, setState] = useState<DirectoryState>(initialDirectoryState);
  const [searchInput, setSearchInput] = useState(initialDirectoryState.search);
  const debouncedSearch = useDebouncedValue(searchInput, 200);
  const [facets, setFacets] = useState<DirectoryFacets>(emptyFacets);
  const [response, setResponse] = useState<DirectoryResponse | null>(null);
  const flatPage = useCursorPagination();
  const groupPages = useGroupCursorPagination();
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);
  const [selectedPerson, setSelectedPerson] = useState<DirectoryPerson | null>(null);
  const [selectedTeamLeader, setSelectedTeamLeader] = useState<TeamLeaderSelection | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [teamLeaders, setTeamLeaders] = useState<ReadonlyMap<string, DirectoryTeamLeader>>(() => new Map());
  const pins = useDirectoryPins(viewerId);
  const [onlyPinned, setOnlyPinned] = useState(false);
  // "Pinned only" has nothing to show once the last pin is gone, so fall back to the full list.
  if (onlyPinned && pins.pinned.length === 0) setOnlyPinned(false);
  const filters = { team: state.team, programRole: state.programRole, cohort: state.cohort };
  const effectiveState = { ...state, search: debouncedSearch };

  useEffect(() => {
    callEndpoint(getDirectoryFacets).then((result) => {
      if (result.ok) setFacets(result.data);
    });
  }, []);

  useEffect(() => {
    // Only team_leader+ viewers get the team leader popup, so nobody else loads the lookup.
    if (!canViewTeamLeaderForms) return;
    callEndpoint(getTeamLeaders).then((result) => {
      if (result.ok) setTeamLeaders(teamLeadersByUid(result.data));
    });
  }, [canViewTeamLeaderForms]);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setLoading(true);
      const result = await callEndpoint(getDirectory, { query: directoryQuery(effectiveState, flatPage.currentCursor, undefined, PAGE_SIZE) });
      if (cancelled) return;
      if (result.ok) {
        setResponse(result.data);
        pins.refresh(directoryMembers(result.data));
        setError(null);
      } else setError(result.error);
      setLoading(false);
    };
    void run();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.view, state.sort, state.team, state.programRole, state.cohort, debouncedSearch, flatPage.currentCursor]);

  const updateState = (next: DirectoryState) => {
    flatPage.reset();
    groupPages.reset();
    setExpandedGroup(null);
    setState(next);
  };

  const handleSearchChange = (value: string) => {
    flatPage.reset();
    groupPages.reset();
    setExpandedGroup(null);
    setSearchInput(value);
  };

  const loadGroupPage = async (team: string, cursor: string | null) => {
    setLoading(true);
    const result = await callEndpoint(getDirectory, { query: directoryQuery(effectiveState, cursor, team, PAGE_SIZE) });
    if (result.ok && result.data.view === "grouped") {
      const nextGroup = result.data.groups[0];
      pins.refresh(directoryMembers(result.data));
      setResponse((current) =>
        current && current.view === "grouped"
          ? { ...current, groups: current.groups.map((group) => (group.team === team && nextGroup ? nextGroup : group)) }
          : current,
      );
      setError(null);
    } else if (!result.ok) setError(result.error);
    setLoading(false);
  };

  const pagination = response?.view === "flat" ? response.pagination : null;
  const filterCount = activeFilterCount(filters);
  const toggleGroup = (team: string) => setExpandedGroup((current) => (current === team ? null : team));

  const openPerson = (person: DirectoryPerson) => {
    const teamLeader = canViewTeamLeaderForms ? directoryTeamLeaderFor(person.uid, teamLeaders) : null;
    if (teamLeader) {
      setSelectedTeamLeader({ person, teamLeader });
      return;
    }
    const menteePath = directoryMenteePath(person.uid, person.isMentee, person.cohort);
    if (menteePath) {
      router.push(menteePath);
      return;
    }
    // Non-mentees keep the existing profile placeholder modal.
    setSelectedPerson(person);
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Directory</h1>
        <p className="text-muted-foreground">Search current members and alumni by name, team, role, or cohort.</p>
      </div>

      <label className="relative block">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="min-h-11 pl-10"
          value={searchInput}
          placeholder="Search by name, email, or UID"
          aria-label="Search by name, email, or UID"
          onChange={(event) => handleSearchChange(event.target.value)}
        />
      </label>

      {/* Below md: one row with a Filters sheet. md to 2xl: filters get their own row. 2xl+: one row. */}
      <div className="flex flex-col gap-2 2xl:flex-row 2xl:items-center 2xl:gap-3">
        <DirectoryFiltersForm filters={filters} facets={facets} onChange={(next) => updateState({ ...state, ...next })} layout="inline" />
        <div className="flex min-w-0 items-center gap-2">
          <Sheet>
            <SheetTrigger asChild>
              <Button className="shrink-0 px-2.5 md:hidden" variant="outline">
                <Filter /> Filters{filterCount ? ` (${filterCount})` : ""}
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom">
              <SheetHeader>
                <SheetTitle>Filters</SheetTitle>
                <SheetDescription>Filter the directory by team, role, or cohort.</SheetDescription>
              </SheetHeader>
              <div className="p-4">
                <DirectoryFiltersForm filters={filters} facets={facets} onChange={(next) => updateState({ ...state, ...next })} />
              </div>
            </SheetContent>
          </Sheet>
          <ViewTabs view={state.view} onChange={(view) => updateState({ ...state, view })} />
          <div className="ml-auto flex items-center gap-2">
            <Select value={state.sort} onValueChange={(sort) => updateState({ ...state, sort: sort as DirectoryState["sort"] })}>
              <SelectTrigger className="shrink-0 px-2.5 text-xs sm:px-3 sm:text-sm" aria-label="Sort">
                <span className="hidden text-muted-foreground lg:inline">Sort:</span>
                {/* Phones show just "A–Z" so the toolbar stays on one row. */}
                <SelectValue>
                  <span className="sm:hidden">{state.sort === "asc" ? "A–Z" : "Z–A"}</span>
                  <span className="hidden sm:inline">{state.sort === "asc" ? "Name A–Z" : "Name Z–A"}</span>
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="asc">Name A–Z</SelectItem>
                <SelectItem value="desc">Name Z–A</SelectItem>
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant="outline"
              aria-pressed={onlyPinned}
              onClick={() => setOnlyPinned((value) => !value)}
              className={`shrink-0 cursor-pointer px-2.5 text-xs sm:px-3 sm:text-sm ${onlyPinned ? PINNED_ACCENT : ""}`}
            >
              <Pin className={onlyPinned ? "fill-current" : undefined} aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Pinned only ·</span> {pins.loaded ? pins.pinned.length : null}
            </Button>
          </div>
        </div>
      </div>

      {pins.loaded && pins.pinned.length > 0 && (
        <section aria-labelledby="directory-pinned-heading" className="overflow-hidden rounded-lg border border-amber-500/30 bg-amber-500/5">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <Pin className="size-4 fill-current text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <h2 id="directory-pinned-heading" className="text-xs font-semibold uppercase tracking-wider">Pinned</h2>
              <span className="text-xs text-muted-foreground">{pins.pinned.length} · only you can see your pins</span>
            </div>
            <span className="text-xs text-muted-foreground">Pinned people stay here across filters, search, and visits on this device.</span>
          </div>
          <div className="overflow-x-auto border-t">
            <div className={DIRECTORY_MIN_WIDTH}>
              {sortPins(pins.pinned, state.sort).map((person) => (
                <DirectoryRow key={person.id} person={person} onOpen={openPerson} pinned onTogglePin={pins.toggle} />
              ))}
            </div>
          </div>
        </section>
      )}

      {error && <p className="rounded-md border border-destructive/50 p-3 text-sm text-destructive">{error}</p>}
      {!onlyPinned && loading && !response ? <p className="py-8 text-sm text-muted-foreground">Loading directory...</p> : null}

      {!onlyPinned && response && (
        <h2 className="-mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">All members</h2>
      )}

      {!onlyPinned && response?.view === "flat" && pagination && (
        <section aria-label="Directory results">
          <div className="overflow-x-auto">
            <div className={DIRECTORY_MIN_WIDTH}>
              <DirectoryHeaderRow />
              {response.members.map((person) => (
                <DirectoryRow key={person.id} person={person} onOpen={openPerson} pinned={pins.pinnedIds.has(person.id)} onTogglePin={pins.toggle} />
              ))}
              {!response.members.length && <p className="py-8 text-center text-muted-foreground">No matching people.</p>}
            </div>
          </div>
          <Pager
            pagination={pagination}
            currentPage={flatPage.currentPage}
            onPrevious={() => flatPage.goPrevious()}
            onNext={() => flatPage.goNext(pagination.nextCursor)}
          />
        </section>
      )}

      {!onlyPinned && response?.view === "grouped" && (
        <section className="space-y-3" aria-label="Directory results by team">
          {response.groups.map((group) => {
            const isExpanded = expandedGroup === group.team;
            const isLarge = group.pagination.total > LARGE_GROUP_THRESHOLD;
            return (
              <div className="rounded-md border" key={group.team}>
                <button
                  type="button"
                  className="flex min-h-11 w-full items-center justify-between gap-2 px-3 py-3 text-left font-medium transition-colors hover:bg-muted/60"
                  onClick={() => toggleGroup(group.team)}
                  aria-expanded={isExpanded}
                >
                  <span>{directoryTeamPresentationFor(group.team).label}</span>
                  <span className="flex items-center gap-2 text-sm font-normal text-muted-foreground">
                    {group.pagination.total} {group.pagination.total === 1 ? "person" : "people"}
                    <ChevronRight className={`size-4 transition-transform ${isExpanded ? "rotate-90" : ""}`} />
                  </span>
                </button>
                {!isExpanded && isLarge && (
                  <p className="border-t px-3 py-2 text-xs text-muted-foreground">
                    Large group — search or filter narrows this before it opens.
                  </p>
                )}
                {isExpanded && (
                  <div className="border-t">
                    <div className="overflow-x-auto">
                      <div className={DIRECTORY_MIN_WIDTH}>
                        {group.members.map((person) => (
                          <DirectoryRow key={person.id} person={person} onOpen={openPerson} pinned={pins.pinnedIds.has(person.id)} onTogglePin={pins.toggle} />
                        ))}
                        {!group.members.length && <p className="py-6 text-center text-muted-foreground">No matching people.</p>}
                      </div>
                    </div>
                    <div className="px-3 pb-3">
                      <Pager
                        pagination={group.pagination}
                        currentPage={groupPages.currentPage(group.team)}
                        onPrevious={() => void loadGroupPage(group.team, groupPages.goPrevious(group.team))}
                        onNext={() => void loadGroupPage(group.team, groupPages.goNext(group.team, group.pagination.nextCursor))}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          {!response.groups.length && <p className="py-8 text-center text-muted-foreground">No matching teams.</p>}
        </section>
      )}

      <TeamLeaderFormsPopup selection={selectedTeamLeader} onClose={() => setSelectedTeamLeader(null)} />

      <Dialog open={selectedPerson !== null} onOpenChange={(open) => { if (!open) setSelectedPerson(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedPerson?.name}</DialogTitle>
            <DialogDescription>Profile details are coming soon. This directory currently supports discovery only.</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
}
