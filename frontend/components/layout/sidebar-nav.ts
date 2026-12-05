import { BookOpenCheck, Briefcase, ChartColumn, ClipboardCheck, DoorOpen, Gauge, GraduationCap, Handshake, Home, SquareTerminal, BookUser, type LucideIcon } from "lucide-react";
import type { UserRole } from "@/lib/auth";

export type SidebarNavItem = { title: string; url: string; icon: LucideIcon; isActive?: boolean; badge?: number };

export function getRoleBasedNav(
  role: UserRole,
  showMemo: boolean,
  showMentees: boolean,
  showHoursBenchmark = false,
  openAssignmentCount = 0,
): SidebarNavItem[] {
  switch (role) {
    case "default":
    case "scholar":
      return [
        { title: "Home", url: "/dashboard", icon: GraduationCap, isActive: true },
        { title: "Directory", url: "/dashboard/directory", icon: BookUser },
        { title: "Opportunities", url: "/dashboard/opportunities", icon: Briefcase },
        { title: "Tutoring", url: "/dashboard/tutoring", icon: BookOpenCheck },
      ];
    case "tutor":
      return [{ title: "Tutoring", url: "/dashboard/tutoring", icon: BookOpenCheck, isActive: true }];
    case "team-leader":
    case "developer":
      return [
        { title: "Home", url: "/dashboard", icon: Home, isActive: true },
        { title: "Directory", url: "/dashboard/directory", icon: BookUser },
        {
          title: "Personal",
          url: "/dashboard/personal",
          icon: ClipboardCheck,
          ...(openAssignmentCount > 0 ? { badge: openAssignmentCount } : {}),
        },
        { title: "Tutoring", url: "/dashboard/tutoring", icon: BookOpenCheck },
        { title: "Room", url: "/dashboard/room", icon: DoorOpen },
        { title: "Opportunities", url: "/dashboard/opportunities", icon: Briefcase },
        ...(showMentees ? [{ title: "Mentees", url: "/dashboard/mentee", icon: Handshake }] : []),
        ...(showMemo ? [{ title: "Memo", url: "/dashboard/memo", icon: ChartColumn }] : []),
        ...(showHoursBenchmark
          ? [{ title: "Hours Benchmark", url: "/dashboard/hours-benchmark", icon: Gauge }]
          : []),
      ];
    default:
      return [{ title: "Playground", url: "#", icon: SquareTerminal, isActive: true }];
  }
}
