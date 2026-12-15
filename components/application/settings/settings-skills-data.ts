import type { ChipColor } from "@/components/base/badges/chip";

/**
 * Seed data for the settings modal's Skills page. Fixed values only, so the
 * server and the client render the same rows.
 */

export type SkillSource = "builtin" | "personal" | "team";

export interface Skill {
  id: string;
  name: string;
  /** One line: when the agent should load the skill. */
  description: string;
  instructions: string;
  source: SkillSource;
  enabled: boolean;
}

export interface SkillDraft {
  name: string;
  description: string;
  instructions: string;
}

export const SKILL_SOURCES: { id: SkillSource; label: string; color: ChipColor }[] = [
  { id: "builtin", label: "Built-in", color: "neutral" },
  { id: "personal", label: "Personal", color: "blue" },
  { id: "team", label: "Team", color: "purple" },
];

export type SkillFilter = "all" | SkillSource;

export const SKILL_FILTERS: { id: SkillFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "builtin", label: "Built-in" },
  { id: "personal", label: "Personal" },
  { id: "team", label: "Team" },
];

export const SKILLS: Skill[] = [
  {
    id: "frontend-design",
    name: "Frontend design",
    description: "Builds polished screens from your design tokens and components.",
    instructions:
      "Start from the existing components. Use semantic tokens for every color, composite type styles for text, and check the result in light and dark.",
    source: "builtin",
    enabled: true,
  },
  {
    id: "pdf",
    name: "PDF",
    description: "Reads, fills in and creates PDF files.",
    instructions: "Extract text and tables page by page. When filling a form, keep the original field names.",
    source: "builtin",
    enabled: true,
  },
  {
    id: "spreadsheets",
    name: "Spreadsheets",
    description: "Cleans, analyzes and charts spreadsheet data.",
    instructions: "Keep formulas instead of pasted values, and name every sheet you add.",
    source: "builtin",
    enabled: true,
  },
  {
    id: "slides",
    name: "Slide decks",
    description: "Turns an outline into a short presentation.",
    instructions: "One idea per slide, a title that states the point, and no more than five bullets.",
    source: "builtin",
    enabled: false,
  },
  {
    id: "research",
    name: "Web research",
    description: "Searches several sources and writes a cited summary.",
    instructions: "Prefer primary sources. Quote sparingly and link every claim to where it came from.",
    source: "builtin",
    enabled: true,
  },
  {
    id: "release-notes",
    name: "Release notes",
    description: "Writes release notes from merged pull requests, in my voice.",
    instructions:
      "Group changes into New, Improved and Fixed. Lead with what a customer notices, keep each line under 20 words, and skip internal refactors.",
    source: "personal",
    enabled: true,
  },
  {
    id: "commit-messages",
    name: "Commit messages",
    description: "Writes one-line commit messages that say what changed.",
    instructions: "Present tense, under 72 characters, and name the area first, for example: Billing: show tax on invoices.",
    source: "personal",
    enabled: true,
  },
  {
    id: "weekly-report",
    name: "Weekly report",
    description: "Summarizes my week from commits, tickets and the calendar.",
    instructions: "Three sections: shipped, in progress, blocked. Link each item and keep it to one screen.",
    source: "personal",
    enabled: false,
  },
  {
    id: "brand-voice",
    name: "Acme brand voice",
    description: "Keeps marketing copy in the Acme tone and word list.",
    instructions: "Warm, plain and specific. Use the approved word list and never promise dates.",
    source: "team",
    enabled: true,
  },
  {
    id: "incident-review",
    name: "Incident review",
    description: "Drafts a blameless review from the incident channel.",
    instructions: "Timeline first, then impact, root cause and follow-ups with owners. No names in the cause.",
    source: "team",
    enabled: true,
  },
  {
    id: "review-checklist",
    name: "Code review checklist",
    description: "Applies the team checklist to every review.",
    instructions: "Check tests, accessibility, error states and naming before style. Flag anything that changes a public API.",
    source: "team",
    enabled: true,
  },
];
