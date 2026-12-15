"use client";

import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { RiLinkM } from "@remixicon/react";
import { SettingsSectionLabel } from "./settings-rows";
import { StatusDot } from "@/components/base/badges/status-dot";
import { Button } from "@/components/base/buttons/button";
import { SOCIAL_COLOR_LOGOS } from "@/components/base/social-button/social-color-logos";
import { SpinnerGlyph } from "@/components/base/spinner/spinner";
import { cx } from "@/utils/cx";
import type { GitProvider, GitProviderLogo } from "./settings-git-data";

/**
 * Private pieces for the settings modal's Git page, on the modal's own
 * recipes: rows inside `SettingsCard`, the Tools page's grid-rows reveal and
 * list rows with a 32px tile, and Profile's commit-on-blur inputs.
 *
 * `GitRow` is `SettingsRow` for a wide control: below a 448px page (the
 * modal on a phone) it stacks the label over the control, so the label never
 * crushes. The page root must be an `@container`.
 */

/* -------------------------------------------------------------------- rows */

export function GitRow({
  label,
  description,
  descriptionId,
  tone = "default",
  stack = true,
  divider = true,
  children,
}: {
  label: string;
  /** One line under the label; a node when it carries code. */
  description?: ReactNode;
  /** Lets the control point at the description (`aria-describedby`). */
  descriptionId?: string;
  /** `error` turns the description into the field's error message. */
  tone?: "default" | "error";
  /** Stack the control under the label on a narrow page. Off for switches. */
  stack?: boolean;
  /** The hairline under the row. Off for the row a `GitReveal` follows. */
  divider?: boolean;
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
          <div
            id={descriptionId}
            aria-live={tone === "error" ? "polite" : undefined}
            className={cx(
              "text-body-2-regular",
              tone === "error" ? "text-text-error-primary" : "text-text-secondary",
            )}
          >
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
export function GitReveal({ open, children }: { open: boolean; children: ReactNode }) {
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

/** Section heading over a card: the muted label and one quieter line. */
export function GitSectionHeader({ title, description }: { title: string; description: string }) {
  const localize = useTemplateCopy();
  return localize((
    <div className="flex w-full flex-col gap-0.5">
      <SettingsSectionLabel>{title}</SettingsSectionLabel>
      <p className="w-full px-3 text-body-2-regular text-text-tertiary">{description}</p>
    </div>
  ));
}

/** A branch name or trailer in code type, kept left-to-right in RTL pages. */
export function GitCode({ children }: { children: string }) {
  return (
    <code dir="ltr" className="rounded-sm bg-background-tertiary-default px-1 font-mono text-body-2-regular text-text-primary">
      {children}
    </code>
  );
}

/* ------------------------------------------------------------------ fields */

/** Git refuses spaces, "..", most punctuation and a leading slash or dot. */
export function gitBranchPrefixError(prefix: string): string | null {
  if (prefix === "") return null;
  if (!/^[A-Za-z0-9._/-]+$/.test(prefix)) return "Use letters, numbers, dots, dashes and slashes.";
  if (/^[./]/.test(prefix) || prefix.includes("..") || prefix.includes("//")) {
    return "Start with a letter or number, with no double dots or slashes.";
  }
  return null;
}

/** A plain shape check, enough for a settings field. */
export function gitEmailError(email: string): string | null {
  if (email.trim() === "") return "Enter an email for your commits.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return "Enter an email like name@acme.com.";
  return null;
}

export function gitNameError(name: string): string | null {
  return name.trim() === "" ? "Enter a name for your commits." : null;
}

/**
 * Profile's commit-on-blur field, with validation: Enter blurs, blur saves a
 * valid change (and calls `onSaved`), Escape puts the saved value back
 * without closing the settings modal. Errors show once the field was left.
 */
export function useGitField(initial: string, validate: (value: string) => string | null, onSaved: () => void) {
  const [value, setValue] = useState(initial);
  const [touched, setTouched] = useState(false);
  const committed = useRef(initial);
  const reverting = useRef(false);
  const error = validate(value);
  const shownError = touched ? error : null;

  const commit = () => {
    if (reverting.current) {
      reverting.current = false;
      return;
    }
    setTouched(true);
    if (error || value === committed.current) return;
    committed.current = value;
    onSaved();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      (event.target as HTMLElement).blur();
    } else if (event.key === "Escape") {
      // React Aria already stops the key here (calling stopPropagation()
      // logs an error), so the settings modal's Escape never sees it.
      reverting.current = true;
      setValue(committed.current);
      setTouched(false);
      // Blur fires synchronously, so the flag only ever skips this one commit.
      (event.target as HTMLElement).blur();
      reverting.current = false;
    }
  };

  return {
    value,
    error: shownError,
    inputProps: {
      value,
      onChange: setValue,
      onBlur: commit,
      onKeyDown,
      isInvalid: shownError != null,
    },
  };
}

/* --------------------------------------------------------------- providers */

/** A provider's mark on a white 32px tile with a hairline. */
function GitProviderTile({ logo }: { logo: GitProviderLogo }) {
  let mark: ReactNode = null;
  if ("icon" in logo) {
    const Icon = logo.icon;
    mark = <Icon className="size-[18px] text-foreground-icon-primary" aria-hidden />;
  } else {
    const color = SOCIAL_COLOR_LOGOS[logo.brand];
    if (color) {
      mark = (
        <svg
          viewBox={color.viewBox}
          aria-hidden
          className="size-[18px]"
          // A build-time constant from the free social-button item, never
          // caller- or user-supplied.
          dangerouslySetInnerHTML={{ __html: color.body }}
        />
      );
    }
  }
  return (
    <span
      aria-hidden
      className="col-start-1 row-span-2 row-start-1 hidden size-8 shrink-0 items-center justify-center rounded-lg border border-separator-border bg-background-primary-default @md:flex"
    >
      {mark}
    </span>
  );
}

export type GitConnection = "connected" | "connecting" | "disconnected";

/**
 * One hosting provider: tile, name, and either the account it is connected
 * as (with Disconnect) or what connecting it does (with Connect, then a
 * short connecting state).
 */
export function GitProviderRow({
  provider,
  connection,
  onConnect,
  onDisconnect,
}: {
  provider: GitProvider;
  connection: GitConnection;
  onConnect: () => void;
  onDisconnect: () => void;
}) {
  const localize = useTemplateCopy();
  let status: ReactNode;
  if (connection === "connected") {
    status = (
      <>
        <StatusDot color="green" className="mt-[3px]" />
        <span className="min-w-0 @md:truncate">{`Connected as ${provider.account}, ${provider.repositories} repositories`}</span>
      </>
    );
  } else if (connection === "connecting") {
    status = (
      <>
        <SpinnerGlyph size="xs" className="mt-[3px] shrink-0" />
        <span className="min-w-0 @md:truncate">Waiting for authorization…</span>
      </>
    );
  } else {
    status = <span className="min-w-0 @md:truncate">{provider.pitch}</span>;
  }

  // Wide page: tile, name over status, button beside both. Narrow page (no
  // tile): the button shares the name's line and the status wraps across the
  // full row under both, so it never truncates to a few words.
  return localize((
    <div
      className={cx(
        "grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5",
        "border-b border-separator-border py-2.5 pe-2.5 last:border-b-0",
        "@md:grid-cols-[auto_minmax(0,1fr)_auto]",
      )}
    >
      <GitProviderTile logo={provider.logo} />
      <p className="col-start-1 row-start-1 truncate text-body-medium text-text-primary @md:col-start-2 @md:self-end">
        {provider.name}
      </p>
      <div
        aria-live="polite"
        className={cx(
          // items-start + a 3px nudge: the 12px dot or spinner centres on the
          // first 18px line when the status wraps on a phone.
          "col-span-2 col-start-1 row-start-2 flex min-w-0 items-start gap-1.5 text-body-2-regular text-text-secondary",
          "@md:col-span-1 @md:col-start-2 @md:self-start",
        )}
      >
        {status}
      </div>
      {connection === "connected" ? (
        <Button
          variant="secondary"
          size="small"
          className="col-start-2 row-start-1 shrink-0 justify-self-end @md:col-start-3 @md:row-span-2"
          aria-label={`Disconnect your ${localize(provider.name)} account`}
          onClick={onDisconnect}
        >
          Disconnect
        </Button>
      ) : (
        <Button
          variant="secondary"
          size="small"
          leadingIcon={RiLinkM}
          className="col-start-2 row-start-1 shrink-0 justify-self-end @md:col-start-3 @md:row-span-2"
          disabled={connection === "connecting"}
          aria-label={`Connect your ${localize(provider.name)} account`}
          onClick={onConnect}
        >
          Connect
        </Button>
      )}
    </div>
  ));
}
