import type { ComponentType } from "react";
import {
  RiBarChartBoxLine,
  RiCalendarLine,
  RiDashboard3Line,
  RiDatabase2Line,
  RiEyeLine,
  RiFileList3Line,
  RiFlowChart,
  RiGitPullRequestLine,
  RiGlobalLine,
  RiMicLine,
  RiPaletteLine,
  RiScreenshot2Line,
  RiShapesLine,
  RiTranslate2,
} from "@remixicon/react";

/**
 * Seed data for the settings modal's Plugins page: the marketplace catalog,
 * and which of its plugins start installed. Fixed values only, so the server
 * and the client render the same rows.
 */

type IconComponent = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

/** Icon tile colours: the status chip token pairs, so both themes follow. */
export type PluginTone = "blue" | "purple" | "lime" | "orange" | "cyan" | "rose" | "yellow" | "neutral";

export type PluginCategory = "engineering" | "design" | "productivity" | "data";

export interface Plugin {
  id: string;
  name: string;
  publisher: string;
  version: string;
  description: string;
  icon: IconComponent;
  tone: PluginTone;
  category: PluginCategory;
}

export interface InstalledPlugin extends Plugin {
  enabled: boolean;
  /** A newer version waiting to be installed. */
  update?: { version: string };
  /** Set once an update lands, for the row's confirmation line. */
  updatedTo?: string;
}

export const PLUGIN_CATEGORIES: { id: "all" | PluginCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "engineering", label: "Engineering" },
  { id: "design", label: "Design" },
  { id: "productivity", label: "Productivity" },
  { id: "data", label: "Data" },
];

export const PLUGIN_CATALOG: Plugin[] = [
  {
    id: "code-review",
    name: "Code review",
    publisher: "BoardUI",
    version: "2.3.1",
    description: "Reviews your diff before you commit and flags risky changes.",
    icon: RiGitPullRequestLine,
    tone: "blue",
    category: "engineering",
  },
  {
    id: "screenshot",
    name: "Screenshot to component",
    publisher: "Acme Labs",
    version: "1.8.0",
    description: "Turns a screenshot into a component built from your design system.",
    icon: RiScreenshot2Line,
    tone: "purple",
    category: "design",
  },
  {
    id: "token-sync",
    name: "Token sync",
    publisher: "BoardUI",
    version: "3.1.0",
    description: "Keeps design tokens in step between your design files and code.",
    icon: RiPaletteLine,
    tone: "cyan",
    category: "design",
  },
  {
    id: "meeting-notes",
    name: "Meeting notes",
    publisher: "Northwind",
    version: "0.9.4",
    description: "Turns recorded calls into notes and follow-ups.",
    icon: RiMicLine,
    tone: "orange",
    category: "productivity",
  },
  {
    id: "changelog",
    name: "Changelog writer",
    publisher: "Acme Labs",
    version: "1.2.2",
    description: "Drafts release notes from merged pull requests.",
    icon: RiFileList3Line,
    tone: "lime",
    category: "engineering",
  },
  {
    id: "browser-preview",
    name: "Browser preview",
    publisher: "Globex",
    version: "2.0.5",
    description: "Opens a live preview of your app next to the chat.",
    icon: RiGlobalLine,
    tone: "rose",
    category: "engineering",
  },
  {
    id: "a11y-audit",
    name: "Accessibility audit",
    publisher: "Acme Labs",
    version: "1.4.0",
    description: "Checks contrast, labels and keyboard paths on every page.",
    icon: RiEyeLine,
    tone: "yellow",
    category: "engineering",
  },
  {
    id: "sql-explorer",
    name: "SQL explorer",
    publisher: "Initech",
    version: "2.2.0",
    description: "Browses tables and runs read-only queries from the chat.",
    icon: RiDatabase2Line,
    tone: "blue",
    category: "data",
  },
  {
    id: "icon-finder",
    name: "Icon finder",
    publisher: "BoardUI",
    version: "1.0.3",
    description: "Searches thousands of icons and drops them into your code.",
    icon: RiShapesLine,
    tone: "purple",
    category: "design",
  },
  {
    id: "translations",
    name: "Translation helper",
    publisher: "Globex",
    version: "1.6.1",
    description: "Finds untranslated strings and drafts the missing translations.",
    icon: RiTranslate2,
    tone: "cyan",
    category: "productivity",
  },
  {
    id: "chart-builder",
    name: "Chart builder",
    publisher: "Initech",
    version: "0.8.0",
    description: "Turns a CSV file or a query result into a chart.",
    icon: RiBarChartBoxLine,
    tone: "lime",
    category: "data",
  },
  {
    id: "calendar",
    name: "Calendar assistant",
    publisher: "Northwind",
    version: "1.1.0",
    description: "Finds meeting times and drafts invites from a prompt.",
    icon: RiCalendarLine,
    tone: "orange",
    category: "productivity",
  },
  {
    id: "profiler",
    name: "Performance profiler",
    publisher: "Acme Labs",
    version: "2.0.0",
    description: "Records page loads and points at the slowest components.",
    icon: RiDashboard3Line,
    tone: "rose",
    category: "engineering",
  },
  {
    id: "diagrams",
    name: "Diagram maker",
    publisher: "Globex",
    version: "1.3.2",
    description: "Draws flowcharts and architecture diagrams from plain text.",
    icon: RiFlowChart,
    tone: "neutral",
    category: "design",
  },
];

const byId = (id: string) => {
  const plugin = PLUGIN_CATALOG.find((p) => p.id === id);
  if (!plugin) throw new Error(`Unknown plugin ${id}`);
  return plugin;
};

/** What the page starts with: six installed, one off, one with an update waiting. */
export const INSTALLED_PLUGINS: InstalledPlugin[] = [
  { ...byId("code-review"), enabled: true },
  {
    ...byId("screenshot"),
    enabled: true,
    update: { version: "1.9.0" },
  },
  { ...byId("token-sync"), enabled: true },
  { ...byId("browser-preview"), enabled: true },
  { ...byId("changelog"), enabled: true },
  { ...byId("meeting-notes"), enabled: false },
];
