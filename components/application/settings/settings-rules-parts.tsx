"use client";

import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";

import { useId, useState, type ComponentType, type ReactNode, type Ref } from "react";
import { RiAddLine, RiDeleteBinLine, RiEditLine, RiFileCopyLine, RiMoreFill } from "@remixicon/react";
import { SettingsSectionLabel } from "./settings-rows";
import { Chip } from "@/components/base/badges/chip";
import {
  Dropdown,
  DropdownGroup,
  DropdownItem,
  DropdownPopover,
  DropdownTrigger,
} from "@/components/base/dropdown/dropdown";
import { Switch } from "@/components/base/switch/switch";
import { cx } from "@/utils/cx";
import { RULE_SCOPES, type Rule, type Workflow } from "./settings-rules-data";

/**
 * Rows and small pieces for the settings modal's Rules and Workflows page,
 * built on the Tools page's recipes: a section label with a tertiary line
 * under it, list rows inside `SettingsCard` (hairline between rows, the
 * last one open), a bare "…" menu, and the whole-row "add" button with its
 * grey plus tile.
 */

type IconComponent = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

/** Section label, an optional tertiary line under it, and an action on the end. */
export function RulesSectionHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  const localize = useTemplateCopy();
  return localize((
    <div className="flex w-full items-end justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-0.5">
        <SettingsSectionLabel>{title}</SettingsSectionLabel>
        {description && <p className="w-full px-3 text-body-2-regular text-text-tertiary">{description}</p>}
      </div>
      {action}
    </div>
  ));
}

export type RulesMenuItem = { id: string; label: string; icon: IconComponent; destructive?: boolean };

/** Bare "…" row action on the grey card, opening a short menu. */
export function RulesRowMenu({
  label,
  items,
  onAction,
}: {
  /** Names the menu for assistive technology ("Actions for Strict types"). */
  label: string;
  items: RulesMenuItem[];
  onAction: (id: string) => void;
}) {
  const localize = useTemplateCopy();
  const [isOpen, setIsOpen] = useState(false);
  return localize((
    <Dropdown isOpen={isOpen} onOpenChange={setIsOpen}>
      <DropdownTrigger
        aria-label={label}
        className={cx(
          "flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md",
          "text-foreground-icon-secondary outline-none transition-colors duration-150 ease",
          "hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring",
          isOpen && "bg-background-secondary-hover",
        )}
      >
        <RiMoreFill className="size-4 shrink-0" aria-hidden />
      </DropdownTrigger>
      <DropdownPopover aria-label={label} placement="bottom end" variant="compact" className="w-[180px]">
        <DropdownGroup>
          {items.map(({ id, label: itemLabel, icon: Icon, destructive }) => (
            <DropdownItem
              key={id}
              onSelect={() => {
                setIsOpen(false);
                onAction(id);
              }}
            >
              <Icon
                className={cx(
                  "size-[18px] shrink-0",
                  destructive ? "text-foreground-icon-error" : "text-foreground-icon-secondary",
                )}
                aria-hidden
              />
              <span
                className={cx(
                  "truncate text-body-medium whitespace-nowrap",
                  destructive ? "text-text-destructive" : "text-text-primary",
                )}
              >
                {itemLabel}
              </span>
            </DropdownItem>
          ))}
        </DropdownGroup>
      </DropdownPopover>
    </Dropdown>
  ));
}

/** Whole-row "add" button closing a card: grey plus tile, title, one line. */
export function RulesAddRow({
  title,
  description,
  onPress,
  ref,
}: {
  title: string;
  description: string;
  onPress: () => void;
  ref?: Ref<HTMLButtonElement>;
}) {
  const localize = useTemplateCopy();
  return localize((
    <button
      ref={ref}
      type="button"
      onClick={onPress}
      className={cx(
        "group flex w-full cursor-pointer items-center gap-2.5 rounded-lg py-2.5 pe-2.5 text-start",
        "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus-ring",
      )}
    >
      <span
        className={cx(
          "flex size-8 shrink-0 items-center justify-center rounded-lg bg-background-tertiary-default",
          "transition-colors duration-150 ease group-hover:bg-background-tertiary-hover",
        )}
      >
        <RiAddLine className="size-5 shrink-0 text-foreground-icon-secondary" aria-hidden />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-body-medium text-text-primary">{title}</span>
        <span className="line-clamp-2 text-body-2-regular text-text-secondary @md:line-clamp-1">{description}</span>
      </span>
    </button>
  ));
}

/** The slash command a workflow answers to, as code. */
export function RulesSlashTrigger({ trigger }: { trigger: string }) {
  return (
    <code
      dir="ltr"
      className="shrink-0 rounded-md bg-background-tertiary-default px-1.5 py-0.5 font-mono text-body-2-medium text-text-primary"
    >
      /{trigger}
    </code>
  );
}

/** Quiet inline text action, the Tools page's "Logout" / "Show output". */
function RulesInlineAction({
  children,
  onClick,
  expanded,
  controls,
}: {
  children: ReactNode;
  onClick: () => void;
  expanded?: boolean;
  controls?: string;
}) {
  const localize = useTemplateCopy();
  return localize((
    <button
      type="button"
      onClick={onClick}
      aria-expanded={expanded}
      aria-controls={controls}
      className={cx(
        "shrink-0 cursor-pointer rounded-sm text-body-2-regular whitespace-nowrap text-text-tertiary",
        "outline-none transition-colors duration-150 ease",
        "hover:text-text-secondary focus-visible:ring-2 focus-visible:ring-border-focus-ring",
      )}
    >
      {children}
    </button>
  ));
}

const RULE_MENU: RulesMenuItem[] = [
  { id: "edit", label: "Edit", icon: RiEditLine },
  { id: "delete", label: "Delete", icon: RiDeleteBinLine, destructive: true },
];

const WORKFLOW_MENU: RulesMenuItem[] = [
  { id: "edit", label: "Edit", icon: RiEditLine },
  { id: "duplicate", label: "Duplicate", icon: RiFileCopyLine },
  { id: "delete", label: "Delete", icon: RiDeleteBinLine, destructive: true },
];

/** One rule: title, scope chip and where it applies, the instruction, a switch and its menu. */
export function RuleRow({
  rule,
  onToggle,
  onAction,
}: {
  rule: Rule;
  onToggle: (enabled: boolean) => void;
  onAction: (action: "edit" | "delete") => void;
}) {
  const localize = useTemplateCopy();
  const scope = RULE_SCOPES.find((s) => s.id === rule.scope) ?? RULE_SCOPES[0];
  return localize((
    <div className="flex w-full items-center gap-3 border-b border-separator-border py-2.5 pe-2.5 last:border-b-0">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {/* Title over scope on a narrow page, so every row keeps the same
            rhythm; side by side once there is room. */}
        <div className="flex min-w-0 flex-col items-start gap-1 @md:flex-row @md:flex-wrap @md:items-center @md:gap-x-2">
          <p
            className={cx(
              "min-w-0 text-body-medium [overflow-wrap:anywhere] transition-colors duration-150 ease @md:truncate",
              rule.enabled ? "text-text-primary" : "text-text-secondary",
            )}
          >
            {rule.title}
          </p>
          <span className="flex min-w-0 items-center gap-1.5">
            <Chip variant="caption" color={scope.color} className="py-0.5">
              {scope.label}
            </Chip>
            {rule.target && (
              <code dir="ltr" className="min-w-0 truncate font-mono text-body-2-regular text-text-tertiary">
                {rule.target}
              </code>
            )}
          </span>
        </div>
        <p className="line-clamp-2 text-body-2-regular text-text-secondary @md:line-clamp-1">{rule.body}</p>
      </div>
      <Switch aria-label={rule.title} isSelected={rule.enabled} onChange={onToggle} />
      <RulesRowMenu
        label={`Actions for ${localize(rule.title)}`}
        items={RULE_MENU}
        onAction={(id) => onAction(id as "edit" | "delete")}
      />
    </div>
  ));
}

/** One workflow: slash trigger and name, last run, an expandable step list, a switch and its menu. */
export function WorkflowRow({
  workflow,
  onToggle,
  onAction,
}: {
  workflow: Workflow;
  onToggle: (enabled: boolean) => void;
  onAction: (action: "edit" | "duplicate" | "delete") => void;
}) {
  const localize = useTemplateCopy();
  const [expanded, setExpanded] = useState(false);
  const stepsId = useId();
  return localize((
    <div className="border-b border-separator-border py-2.5 pe-2.5 last:border-b-0">
      <div className="flex w-full items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          {/* Command over name on a narrow page, so every row keeps the
              same rhythm; side by side once there is room. */}
          <div className="flex min-w-0 flex-col items-start gap-1 @md:flex-row @md:items-center @md:gap-2">
            <RulesSlashTrigger trigger={workflow.trigger} />
            <p
              className={cx(
                "min-w-0 text-body-medium [overflow-wrap:anywhere] transition-colors duration-150 ease @md:truncate",
                workflow.enabled ? "text-text-primary" : "text-text-secondary",
              )}
            >
              {workflow.name}
            </p>
          </div>
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
            <p className="truncate text-body-2-regular text-text-secondary">{workflow.lastRun}</p>
            <RulesInlineAction onClick={() => setExpanded((v) => !v)} expanded={expanded} controls={stepsId}>
              {expanded
                ? "Hide steps"
                : workflow.steps.length === 1
                  ? "Show 1 step"
                  : `Show ${workflow.steps.length} steps`}
            </RulesInlineAction>
          </div>
        </div>
        <Switch aria-label={workflow.name} isSelected={workflow.enabled} onChange={onToggle} />
        <RulesRowMenu
          label={`Actions for ${localize(workflow.name)}`}
          items={WORKFLOW_MENU}
          onAction={(id) => onAction(id as "edit" | "duplicate" | "delete")}
        />
      </div>

      {/* Step list: the Tools page's grid-rows grow, inert while closed. */}
      <div
        id={stepsId}
        inert={!expanded || undefined}
        className={cx(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
          expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <ol aria-label={`Steps of ${localize(workflow.name)}`} className="flex flex-col gap-1.5 pt-2.5">
            {workflow.steps.map((step, index) => (
              <li key={`${index}-${step}`} className="flex items-start gap-2">
                <span
                  aria-hidden
                  className="flex size-5 shrink-0 items-center justify-center rounded-full bg-background-tertiary-default text-caption-1-medium text-text-secondary"
                >
                  {index + 1}
                </span>
                <span className="min-w-0 pt-px text-body-2-regular text-text-secondary">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  ));
}
