"use client";

import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";

import { cx } from "@/utils/cx";
import type { ThemeChoice } from "./settings-appearance-data";

/**
 * The drawn app inside each Appearance theme tile: a sidebar with its
 * selected row, a heading, two stat cards and a bar chart, painted in the
 * app's accent, so a new pick shows here as it lands everywhere else.
 * Decorative only (aria-hidden); the radio's label names it.
 *
 * Each tile must look the same whichever theme the page is in:
 *   dark   a `.dark` subtree, so the real dark tokens resolve inside it.
 *   light  the light tokens cannot be re-entered from under `html.dark`
 *          (they live on `:root` only), so this one is drawn in plain white
 *          with black washes, the same exception the theme toggle's glass
 *          skin makes for a surface that must not follow the page.
 *   system the two, split on a diagonal.
 */

const LIGHT = {
  frame: "bg-white",
  panel: "bg-black/[0.045]",
  line: "bg-black/[0.16]",
  faint: "bg-black/[0.08]",
};

const DARK = {
  frame: "bg-background-full",
  panel: "bg-background-secondary-default",
  line: "bg-foreground-icon-quaternary",
  faint: "bg-background-tertiary-default",
};

const BARS = ["h-[40%]", "h-[70%]", "h-[52%]", "h-[86%]", "h-[64%]"];

function AppDrawing({ tone }: { tone: typeof LIGHT }) {
  const localize = useTemplateCopy();
  return localize((
    <span className={cx("absolute inset-0 flex gap-[5%] p-[6%]", tone.frame)}>
      {/* Sidebar */}
      {/* Vertical gaps are fixed pixels: a percentage row gap needs a
          definite height to resolve against; widths and padding scale. */}
      <span className={cx("flex w-[30%] flex-col gap-[3px] overflow-hidden rounded-[5px] p-[6%]", tone.panel)}>
        <span className={cx("block h-1 w-3/4 shrink-0 rounded-full", tone.line)} />
        <span className="mt-px block h-1.5 w-full shrink-0 rounded-[2px] bg-accent-500" />
        <span className={cx("block h-[3px] w-2/3 shrink-0 rounded-full", tone.faint)} />
        <span className={cx("block h-[3px] w-3/4 shrink-0 rounded-full", tone.faint)} />
        <span className={cx("block h-[3px] w-1/2 shrink-0 rounded-full", tone.faint)} />
      </span>
      {/* Content */}
      <span className="flex min-w-0 flex-1 flex-col gap-1 py-[2%]">
        <span className={cx("block h-1 w-1/2 shrink-0 rounded-full", tone.line)} />
        <span className="flex min-h-0 flex-[2] gap-[6%]">
          <span className={cx("block flex-1 rounded-[4px]", tone.panel)} />
          <span className={cx("block flex-1 rounded-[4px]", tone.panel)} />
        </span>
        <span className={cx("flex min-h-0 flex-[5] items-end gap-[6%] rounded-[4px] px-[8%] pt-[8%]", tone.panel)}>
          {BARS.map((height, index) => (
            <span
              key={index}
              className={cx("block flex-1 rounded-t-[2px]", height, index === 3 ? "bg-accent-500" : tone.faint)}
            />
          ))}
        </span>
      </span>
    </span>
  ));
}

export function ThemePreview({ theme }: { theme: ThemeChoice }) {
  const localize = useTemplateCopy();
  const showLight = theme !== "dark";
  const showDark = theme !== "light";
  const split = theme === "system";
  return localize((
    <span aria-hidden className="absolute inset-0 block">
      {showLight && <AppDrawing tone={LIGHT} />}
      {showDark && (
        <span
          className={cx(
            "dark absolute inset-0 block",
            // Physical on purpose: a drawing, not layout, so it does not mirror.
            split && "[clip-path:polygon(62%_0,100%_0,100%_100%,38%_100%)]",
          )}
        >
          <AppDrawing tone={DARK} />
        </span>
      )}
    </span>
  ));
}
