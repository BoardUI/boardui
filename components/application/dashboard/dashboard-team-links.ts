import type { ComponentType } from "react";
import { usePathname } from "next/navigation";
import type { DashboardNavTab } from "./dashboard-sidebar";
import {
  RiBankCardLine,
  RiBox3Line,
  RiCustomerServiceLine,
  RiGroupLine,
  RiNotification3Line,
  RiSchoolLine,
  RiShieldUserLine,
} from "@remixicon/react";
import { TeamTabIcon } from "./dashboard-team-tab-icon";

/**
 * The six team settings routes, in section-navigation order. Shared by the
 * sidebar (its Team tab and team menu) and the settings frame (breadcrumb,
 * section links), so every entry point lands on the same pages.
 *
 * `path` is relative to the settings base (`useTeamSettingsBase()`): ""
 * for Billing at the root, "/people" and so on below it. `menuLabel` is
 * the matching team menu row, which keys `DashboardSidebar`'s
 * `teamMenuLinks` and `teamMenuSelected`.
 */

type IconComponent = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

export type TeamSettingsPageKey = "people" | "billing" | "company" | "integrations" | "notifications" | "account";

export interface TeamSettingsPage {
  key: TeamSettingsPageKey;
  /** Section navigation and breadcrumb label. */
  label: string;
  /** The team menu row that opens this page. */
  menuLabel: string;
  icon: IconComponent;
  /** Relative to the settings base: "" for the root page, "/people" below it. */
  path: string;
}

export const TEAM_SETTINGS_PAGES: readonly TeamSettingsPage[] = [
  { key: "billing", label: "Billing", menuLabel: "Billing", icon: RiBankCardLine, path: "" },
  { key: "people", label: "People", menuLabel: "People", icon: RiGroupLine, path: "/people" },
  { key: "company", label: "Company", menuLabel: "Company Details", icon: RiSchoolLine, path: "/company" },
  { key: "integrations", label: "Integrations", menuLabel: "Integrations", icon: RiBox3Line, path: "/integrations" },
  { key: "notifications", label: "Notifications", menuLabel: "Notifications", icon: RiNotification3Line, path: "/notifications" },
  { key: "account", label: "Account", menuLabel: "Account Details", icon: RiShieldUserLine, path: "/account" },
];

/**
 * Support sits beside the settings pages (the sidebar's Support row opens
 * it) and shares their frame, without the section tabs.
 */
export const TEAM_SUPPORT_PAGE = {
  key: "support",
  label: "Support",
  icon: RiCustomerServiceLine,
  path: "/support",
} as const;

/** Where the settings pages live on boardui.com, used off a settings route. */
export const TEAM_SETTINGS_BASE = "/templates/settings";

/** Team menu row label → route, for a given settings base. */
export function teamMenuLinks(base: string = TEAM_SETTINGS_BASE): Record<string, string> {
  return Object.fromEntries(TEAM_SETTINGS_PAGES.map((page) => [page.menuLabel, `${base}${page.path}`]));
}

/** A settings page's key among the sidebar's rows, which `selected` marks. */
export const teamSettingsNavKey = (key: TeamSettingsPageKey) => `settings-${key}`;

/**
 * The settings pages as the sidebar's Team tab, for a given settings base: the
 * same six pages the team menu opens, each a row with its own icon.
 */
export function teamSettingsNavTab(base: string = TEAM_SETTINGS_BASE): DashboardNavTab {
  return {
    key: "team",
    label: "Team",
    icon: TeamTabIcon,
    header: "team",
    items: TEAM_SETTINGS_PAGES.map((page) => ({
      key: teamSettingsNavKey(page.key),
      label: page.label,
      icon: page.icon,
      href: `${base}${page.path}`,
    })),
  };
}

/** Team menu row label → route on boardui.com. */
export const TEAM_MENU_LINKS: Readonly<Record<string, string>> = teamMenuLinks();

/**
 * The settings routes' base, read off the current URL so the same links work
 * on the hosted preview (`/templates/settings`, with an optional language
 * prefix) and in an installed app (`/settings`). Anywhere else it falls back
 * to the hosted path.
 */
export function useTeamSettingsBase(): string {
  const pathname = usePathname() ?? "";
  return (
    pathname.match(/^((?:\/[a-z]{2}(?:-[a-zA-Z]{2,4})?)?(?:\/templates)?\/settings)(?:\/|$)/)?.[1] ??
    TEAM_SETTINGS_BASE
  );
}
