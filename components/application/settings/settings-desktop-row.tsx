"use client";

import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";

import type { ReactNode } from "react";
import { cx } from "@/utils/cx";

/**
 * Rows for the settings modal's Desktop app page.
 *
 * `DesktopRow` is `SettingsRow`'s chrome for a wide control (a select, a
 * shortcut field with its button): it stacks the label over the control when
 * the page is narrower than 448px, the modal's content width on a phone.
 * The page root must be an `@container`. Its description can be announced
 * (`live`) for status lines that change on their own.
 *
 * `DesktopReveal` slides a dependent row open under the row that turns it
 * on (the Tools page's grid-rows transition), inert while closed. The
 * hairline lives on the wrapper and only while open; keep a reveal off the
 * end of its card.
 */
export function DesktopRow({
  label,
  description,
  tone = "default",
  live = false,
  children,
}: {
  label: string;
  description?: string;
  tone?: "default" | "error";
  live?: boolean;
  children?: ReactNode;
}) {
  const localize = useTemplateCopy();
  return localize((
    <div
      className={cx(
        "flex min-h-[52px] w-full flex-col items-start gap-2 py-2.5 pe-2.5",
        "@md:flex-row @md:items-center @md:justify-between @md:gap-4",
        "border-b border-separator-border last:border-b-0",
      )}
    >
      <div className="flex min-w-0 flex-col">
        <p className="text-body-regular text-text-primary">{label}</p>
        {description && (
          <p
            aria-live={live || tone === "error" ? "polite" : undefined}
            className={cx("text-body-2-regular", tone === "error" ? "text-text-error-primary" : "text-text-secondary")}
          >
            {description}
          </p>
        )}
      </div>
      {children && <div className="flex max-w-full shrink-0 flex-wrap items-center gap-2">{children}</div>}
    </div>
  ));
}

export function DesktopReveal({ open, children }: { open: boolean; children: ReactNode }) {
  const localize = useTemplateCopy();
  return localize((
    <div
      inert={!open || undefined}
      aria-hidden={!open || undefined}
      className={cx(
        "grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
        open ? "grid-rows-[1fr] border-b border-separator-border opacity-100" : "grid-rows-[0fr] opacity-0",
      )}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  ));
}
