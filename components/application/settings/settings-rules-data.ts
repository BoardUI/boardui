import type { ChipColor } from "@/components/base/badges/chip";

/**
 * Seed data for the settings modal's Rules and Workflows page. Fixed values
 * only, so the server and the client render the same rows.
 */

export type RuleScope = "always" | "project" | "file";

export interface Rule {
  id: string;
  title: string;
  /** The instruction itself, shown truncated under the title. */
  body: string;
  scope: RuleScope;
  /** Project name (scope "project") or file pattern (scope "file"). */
  target?: string;
  enabled: boolean;
}

export interface RuleDraft {
  title: string;
  body: string;
  scope: RuleScope;
  target?: string;
}

export const RULE_SCOPES: { id: RuleScope; label: string; color: ChipColor }[] = [
  { id: "always", label: "Always", color: "blue" },
  { id: "project", label: "Project", color: "purple" },
  { id: "file", label: "File type", color: "cyan" },
];

export const RULE_PROJECTS = ["acme-web", "acme-mobile", "design-system"];

export const RULES: Rule[] = [
  {
    id: "tokens",
    title: "Use semantic tokens",
    body: "Style with the design system's semantic tokens. Never use raw palette colors or hex values.",
    scope: "always",
    enabled: true,
  },
  {
    id: "copy",
    title: "Sentence case copy",
    body: "Write interface copy in sentence case, with short and concrete labels.",
    scope: "always",
    enabled: true,
  },
  {
    id: "server",
    title: "Server components first",
    body: "Keep components on the server unless they need state, effects or browser APIs.",
    scope: "project",
    target: "acme-web",
    enabled: true,
  },
  {
    id: "types",
    title: "Strict types",
    body: "Never use any. Narrow unknown values with type guards and keep every export typed.",
    scope: "file",
    target: "*.ts, *.tsx",
    enabled: true,
  },
  {
    id: "tests",
    title: "Test every bug fix",
    body: "Write a failing test that reproduces the bug before changing any code.",
    scope: "project",
    target: "acme-mobile",
    enabled: false,
  },
];

export interface Workflow {
  id: string;
  name: string;
  /** Typed after a slash in the composer, without the slash. */
  trigger: string;
  steps: string[];
  lastRun: string;
  enabled: boolean;
}

export interface WorkflowDraft {
  name: string;
  trigger: string;
  steps: string[];
}

export const WORKFLOWS: Workflow[] = [
  {
    id: "review",
    name: "Review my changes",
    trigger: "review",
    steps: [
      "Read the diff against the main branch",
      "Run the type checker and the test suite",
      "List risky changes with their file and line",
      "Suggest fixes as a patch",
    ],
    lastRun: "Last run 2 hours ago",
    enabled: true,
  },
  {
    id: "ship",
    name: "Ship a release",
    trigger: "ship",
    steps: [
      "Run the full test suite",
      "Bump the version and write the changelog",
      "Open a pull request with a summary",
      "Merge once every check passes",
    ],
    lastRun: "Last run yesterday",
    enabled: true,
  },
  {
    id: "triage",
    name: "Triage new issues",
    trigger: "triage",
    steps: [
      "Collect the issues opened since yesterday",
      "Label each one by area and severity",
      "Suggest an owner from the team",
    ],
    lastRun: "Last run 5 days ago",
    enabled: false,
  },
  {
    id: "standup",
    name: "Write my standup",
    trigger: "standup",
    steps: [
      "Gather yesterday's commits and merged pull requests",
      "Summarize progress and blockers in three lines",
    ],
    lastRun: "Last run this morning",
    enabled: true,
  },
];

/** Lowercase letters, digits and single dashes: what the composer accepts after a slash. */
export const TRIGGER_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
