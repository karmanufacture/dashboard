import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  ClipboardCheck,
  LayoutDashboard,
  MessagesSquare,
  Settings,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  match?: (pathname: string) => boolean;
};

export type NavGroup = {
  id: string;
  label?: string;
  items: NavItem[];
};

/** Primary work — semua sales */
export const NAV_WORK: NavItem[] = [
  {
    href: "/conversations",
    label: "Conversations",
    icon: MessagesSquare,
    match: (p) => p === "/conversations" || p.startsWith("/conversations/"),
  },
  {
    href: "/",
    label: "Dashboard",
    icon: LayoutDashboard,
    match: (p) => p === "/",
  },
];

/** Supervisor / Owner */
export const NAV_LEAD: NavItem[] = [
  {
    href: "/approval",
    label: "Approval",
    icon: ClipboardCheck,
    match: (p) => p.startsWith("/approval"),
  },
  {
    href: "/reports",
    label: "Reports",
    icon: BarChart3,
    match: (p) => p.startsWith("/reports") || p.startsWith("/ai-reports"),
  },
];

/** Satu pintu settings — isi di /settings */
export const NAV_SETTINGS: NavItem[] = [
  {
    href: "/settings",
    label: "Settings",
    icon: Settings,
    match: (p) =>
      p.startsWith("/settings") ||
      p.startsWith("/whatsapp-sync") ||
      p.startsWith("/business-hours") ||
      p.startsWith("/team"),
  },
];

export const NAV_GROUPS: NavGroup[] = [
  { id: "work", items: NAV_WORK },
  { id: "lead", label: "Lead", items: NAV_LEAD },
  { id: "settings", items: NAV_SETTINGS },
];

export function isNavActive(item: NavItem, pathname: string) {
  if (item.match) return item.match(pathname);
  if (item.href === "/") return pathname === "/";
  return pathname.startsWith(item.href);
}
