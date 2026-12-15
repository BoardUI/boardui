"use client";

import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";

import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { Focusable } from "react-aria-components";
import {
  RiAddLine,
  RiCheckLine,
  RiDeleteBinLine,
  RiFileCopyLine,
  RiKey2Line,
  RiMoreFill,
  RiRefreshLine,
} from "@remixicon/react";
import { SettingsSectionLabel, SettingsValueField } from "./settings-rows";
import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import {
  Dropdown,
  DropdownGroup,
  DropdownItem,
  DropdownPopover,
  DropdownTrigger,
} from "@/components/base/dropdown/dropdown";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { cx } from "@/utils/cx";
import { DEVELOPER_TOKEN_ACCESS, type DeveloperToken } from "./settings-developer-data";

/**
 * Private pieces for the settings modal's Developer page, on the modal's own
 * recipes: rows inside `SettingsCard`, the Tools page's bare "…" menu and its
 * grid-rows reveal, and the read-only grey value field with a copy button.
 *
 * `DeveloperRow` is `SettingsRow` for a wide control: below a 448px page
 * (the modal on a phone) it stacks the label over the control, so the label
 * never crushes. The page root must be an `@container`.
 */

type IconComponent = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

/* -------------------------------------------------------------------- rows */

export function DeveloperRow({
  label,
  description,
  stack = true,
  divider = true,
  live = false,
  children,
}: {
  label: string;
  /** One line under the label; a node when it carries status or code. */
  description?: ReactNode;
  /** Stack the control under the label on a narrow page. Off for switches. */
  stack?: boolean;
  /** The hairline under the row. Off for the row a `DeveloperReveal` follows. */
  divider?: boolean;
  /** Announce description changes, for a status line that updates itself. */
  live?: boolean;
  children?: ReactNode;
}) {
  const localize = useTemplateCopy();
  return localize((
    <div
      className={cx(
        "flex min-h-[52px] w-full py-2.5 pe-2.5",
        stack
          ? "flex-col items-start gap-2 @md:flex-row @md:items-center @md:justify-between @md:gap-4"
          : "items-center justify-between gap-4",
        divider && "border-b border-separator-border last:border-b-0",
      )}
    >
      <div className="flex min-w-0 flex-col">
        <p className="text-body-regular text-text-primary">{label}</p>
        {description != null && (
          <div aria-live={live ? "polite" : undefined} className="text-body-2-regular text-text-secondary">
            {description}
          </div>
        )}
      </div>
      {children != null && (
        <div
          className={cx(
            "flex min-w-0 items-center gap-2",
            stack ? "w-full @md:w-auto @md:shrink-0 @md:justify-end" : "shrink-0",
          )}
        >
          {children}
        </div>
      )}
    </div>
  ));
}

/**
 * Slides dependent rows open at the end of a card, under the row that turns
 * them on (give that row `divider={false}`). The hairline above the revealed
 * rows sits inside the clipped area, so a closed reveal leaves no stray
 * border, and the closed rows are inert.
 */
export function DeveloperReveal({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div
      inert={!open || undefined}
      aria-hidden={!open || undefined}
      className={cx(
        "grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <div className="flex flex-col border-t border-separator-border">{children}</div>
      </div>
    </div>
  );
}

/** Section heading over a card: the muted label, one line, and an action. */
export function DeveloperSectionHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  const localize = useTemplateCopy();
  // Wide page: the action sits beside both lines, on the description's
  // baseline (the Tools recipe). Narrow page: it stays on the title's line
  // and the description runs the full width under both, so neither crushes.
  return localize((
    <div
      className={cx(
        "grid w-full items-center gap-x-3 gap-y-0.5",
        action ? "grid-cols-[minmax(0,1fr)_auto]" : "grid-cols-1",
      )}
    >
      <SettingsSectionLabel className="col-start-1 row-start-1">{title}</SettingsSectionLabel>
      {description && (
        <p
          className={cx(
            "col-start-1 row-start-2 w-full px-3 text-body-2-regular text-text-tertiary",
            action && "col-span-2 @md:col-span-1",
          )}
        >
          {description}
        </p>
      )}
      {action && (
        <div className={cx("col-start-2 row-start-1 flex justify-end", description && "@md:row-span-2 @md:self-end")}>
          {action}
        </div>
      )}
    </div>
  ));
}

/** A path or address in code type, kept left-to-right in RTL pages. */
export function DeveloperCode({ children, className }: { children: string; className?: string }) {
  return (
    <code dir="ltr" className={cx("font-mono text-body-2-regular", className)}>
      {children}
    </code>
  );
}

/* -------------------------------------------------------------------- copy */

/** Copy to the clipboard where the browser allows it; never throws. */
export function copyDeveloperText(text: string) {
  try {
    void navigator.clipboard?.writeText(text).catch(() => undefined);
  } catch {
    // Clipboard unavailable (insecure context): nothing to do.
  }
}

/**
 * A small icon button that copies `value` and shows a check for a moment.
 * The change is announced, since the tooltip closes on press.
 */
export function DeveloperCopyButton({ value, label }: { value: string; label: string }) {
  const localize = useTemplateCopy();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const copy = () => {
    copyDeveloperText(value);
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  };

  return localize((
    <>
      <TooltipTrigger delay={200}>
        <Focusable>
          <Button variant="secondary" iconOnly leadingIcon={copied ? RiCheckLine : RiFileCopyLine} size="small" aria-label={label} onClick={copy} />
        </Focusable>
        <Tooltip size="md">{copied ? "Copied" : label}</Tooltip>
      </TooltipTrigger>
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </>
  ));
}

/**
 * The grey read-only value field with a copy button beside it: 202px on a
 * wide page, the full row once the row stacks.
 */
export function DeveloperCopyField({
  value,
  copyValue,
  label,
  icon,
  muted = false,
}: {
  value: string;
  /** What lands on the clipboard, when it differs from what is shown. */
  copyValue?: string;
  /** Names the copy button ("Copy server address"). */
  label: string;
  icon?: IconComponent;
  muted?: boolean;
}) {
  return (
    <div className="flex w-full min-w-0 items-center gap-1.5 @md:w-auto">
      <SettingsValueField
        icon={icon}
        muted={muted}
        className="w-full min-w-0 flex-1 @md:w-[202px] @md:flex-none"
      >
        <bdi dir="ltr">{value}</bdi>
      </SettingsValueField>
      <DeveloperCopyButton value={copyValue ?? value} label={label} />
    </div>
  );
}

/* ------------------------------------------------------------------ tokens */

export type DeveloperTokenAction = "regenerate" | "revoke";

type TokenMenuItem = { id: DeveloperTokenAction; label: string; icon: IconComponent; destructive?: boolean };

const TOKEN_MENU: TokenMenuItem[] = [
  { id: "regenerate", label: "Regenerate", icon: RiRefreshLine },
  { id: "revoke", label: "Revoke", icon: RiDeleteBinLine, destructive: true },
];

/** The Tools page's bare "…" trigger and its menu. */
function DeveloperTokenMenu({ label, onAction }: { label: string; onAction: (id: DeveloperTokenAction) => void }) {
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
          {TOKEN_MENU.map(({ id, label: itemLabel, icon: Icon, destructive }) => (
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

/**
 * One personal access token: key tile, name with its access chip, the
 * masked secret beside its expiry (a yellow or rose chip when it is close or
 * past), when it was last used (on a wide page), and the row menu.
 */
export function DeveloperTokenRow({
  token,
  onAction,
}: {
  token: DeveloperToken;
  onAction: (action: DeveloperTokenAction) => void;
}) {
  const localize = useTemplateCopy();
  const access = DEVELOPER_TOKEN_ACCESS.find((option) => option.id === token.access) ?? DEVELOPER_TOKEN_ACCESS[0];
  const expired = token.state === "expired";
  return localize((
    <div className="flex w-full items-center gap-3 border-b border-separator-border py-2.5 pe-2.5 last:border-b-0">
      <span
        aria-hidden
        className="hidden size-8 shrink-0 items-center justify-center rounded-lg bg-background-tertiary-default @xs:flex"
      >
        <RiKey2Line
          className={cx("size-[18px] shrink-0", expired ? "text-foreground-icon-tertiary" : "text-foreground-icon-secondary")}
          aria-hidden
        />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <p
            className={cx(
              "min-w-0 truncate text-body-medium",
              expired ? "text-text-secondary" : "text-text-primary",
            )}
          >
            {token.name}
          </p>
          <Chip variant="caption" color={token.access === "write" ? "blue" : "neutral"} className="py-0.5">
            {access.label}
          </Chip>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-body-2-regular text-text-secondary">
          <DeveloperCode className="shrink-0 rounded-sm bg-background-tertiary-default px-1 text-text-secondary">
            {`bui_pat_••••${token.last4}`}
          </DeveloperCode>
          {/* The expiry carries the state: a tinted chip once it needs attention. */}
          {token.state === "active" ? (
            <span className="min-w-0">{token.expires}</span>
          ) : (
            <Chip variant="caption" color={expired ? "rose" : "yellow"} className="py-0.5">
              {token.expires}
            </Chip>
          )}
        </div>
      </div>
      <span className="hidden shrink-0 text-body-2-regular whitespace-nowrap text-text-tertiary @md:block">
        {token.lastUsed}
      </span>
      <DeveloperTokenMenu label={`Actions for ${localize(token.name)}`} onAction={onAction} />
    </div>
  ));
}

/** Shown once every token is revoked: the settings pages' centered empty block (title, one line, action). */
export function DeveloperTokensEmpty({ onGenerate }: { onGenerate: () => void }) {
  const localize = useTemplateCopy();
  return localize((
    <div className="flex w-full flex-col items-center gap-3 rounded-2xl bg-background-secondary-default px-6 py-8">
      <div className="flex flex-col items-center gap-1 text-center">
        <p className="text-body-medium text-text-primary">No access tokens</p>
        <p className="max-w-[360px] text-body-2-regular text-text-secondary">
          Generate a token to call the BoardUI API from scripts, editors and launchers.
        </p>
      </div>
      <Button variant="secondary" size="small" leadingIcon={RiAddLine} onClick={onGenerate}>
        Generate token
      </Button>
    </div>
  ));
}
