"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Radio as AriaRadio } from "react-aria-components";
import { SettingsCard, SettingsRow, SettingsSectionLabel } from "./settings-rows";
import { DEFAULT_ACCENT_HUE, applyAccent, type AccentHue } from "@/components/application/theme/accent";
import { useAccentSelection } from "@/components/application/theme/use-accent-selection";
import {
  THEME_CHANGE_EVENT,
  applyTheme,
  applyThemeWithTransition,
  useThemeMode,
  type ThemeMode,
} from "@/components/application/theme/theme-toggle";
import { RadioDot, RadioGroup } from "@/components/base/radio/radio";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { Select, SelectItem } from "@/components/base/select/select";
import { Switch } from "@/components/base/switch/switch";
import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";
import { ACCENT_OPTIONS, FONT_SIZES, THEME_CHOICES, type ThemeChoice } from "./settings-appearance-data";
import { ThemePreview } from "./settings-appearance-preview";

/**
 * The settings modal's "Appearance" page. Renders under the modal's title
 * row and scroll region, on the modal's 24px section rhythm.
 *
 *   Theme         Light, Dark and System tiles, each a drawing of the app in
 *                 that theme. Picking one switches the theme for real, through
 *                 the sidebar ThemeToggle's own `applyThemeWithTransition`
 *                 (instant when Reduce motion is on). System follows the
 *                 device while this page is open, and remembers the choice.
 *   Accent color  swatches. Picking one re-tints the app for real through
 *                 the accent engine (`applyAccent`), which also remembers
 *                 it; the theme tiles are drawn in the accent, so they
 *                 follow. An accent set elsewhere that is not one of the
 *                 swatches (a custom color) leaves none selected.
 *   Interface     density, font size, reduce motion, tooltips.
 *
 * The root is an `@container`: rows with a wide control stack the label over
 * it below 448px, which is the modal's content width on a phone.
 */

/* ------------------------------------------------- "System" preference */

// The ThemeToggle stores only light or dark. Following the device is this
// page's extra: kept under its own key, with an in-memory fallback when
// storage is blocked so the choice still holds for the visit.
const PREFERENCE_KEY = "boardui:theme-preference";
const PREFERENCE_EVENT = "boardui:theme-preference-change";
let followsSystemFallback = false;

function readFollowsSystem(): boolean {
  try {
    return window.localStorage.getItem(PREFERENCE_KEY) === "system";
  } catch {
    return followsSystemFallback;
  }
}

function writeFollowsSystem(follow: boolean) {
  followsSystemFallback = follow;
  try {
    if (follow) window.localStorage.setItem(PREFERENCE_KEY, "system");
    else window.localStorage.removeItem(PREFERENCE_KEY);
  } catch {
    // Storage blocked: the in-memory fallback carries the choice.
  }
  window.dispatchEvent(new Event(PREFERENCE_EVENT));
}

function subscribeFollowsSystem(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === PREFERENCE_KEY) onChange();
  };
  window.addEventListener(PREFERENCE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(PREFERENCE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

const DARK_QUERY = "(prefers-color-scheme: dark)";

function deviceTheme(): ThemeMode {
  return window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

/* ------------------------------------------------------------- pieces */

/** Label over control below 448px, side by side above (SettingsRow chrome). */
function AppearanceRow({ label, description, children }: { label: string; description?: string; children: ReactNode }) {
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
        {description && <p className="text-body-2-regular text-text-secondary">{description}</p>}
      </div>
      <div className="flex max-w-full shrink-0 items-center">{children}</div>
    </div>
  ));
}

/**
 * The reflection stack that turns a round swatch into a lit sphere, as on
 * the landing page's accent dock: a bottom sheen, a blurred top dome with a
 * tighter hotspot, and a wide bounce light rising from the bottom edge.
 * Percentages of the swatch, so any size can wear it. Mount inside an
 * `overflow-hidden rounded-full` element.
 */
function AccentGloss() {
  return (
    <>
      <span aria-hidden className="absolute inset-0 bg-linear-to-b from-[#ffffff00] to-[#ffffff4d]" />
      <span
        aria-hidden
        className="absolute top-0 left-[7.7%] h-[38.5%] w-[84.6%] rounded-[50%] bg-linear-to-b from-[#ffffff80] to-[#ffffff00] blur-[0.5px]"
      />
      <span
        aria-hidden
        className="absolute top-0 left-[34.6%] h-[11.5%] w-[30.8%] rounded-[50%] bg-linear-to-b from-[#ffffff80] to-[#ffffff00] blur-[1px]"
      />
      <span
        aria-hidden
        className="absolute top-[73.1%] left-[-23.1%] h-[53.8%] w-[138.5%] rounded-[50%] bg-linear-to-b from-[#ffffff00] to-[#ffffff80] blur-[0.5px]"
      />
    </>
  );
}

function ThemeTile({
  choice,
  label,
  tileRef,
}: {
  choice: ThemeChoice;
  label: string;
  tileRef: (node: HTMLLabelElement | null) => void;
}) {
  const localize = useTemplateCopy();
  return localize((
    <AriaRadio ref={tileRef} value={choice} className="group flex min-w-0 cursor-pointer flex-col gap-2 outline-none">
      {({ isSelected, isFocusVisible, isHovered }) => (
        <>
          <span
            className={cx(
              "relative block aspect-[16/10] w-full overflow-hidden rounded-xl transition-shadow duration-150 ease",
              isFocusVisible
                ? "ring-2 ring-border-focus-ring ring-offset-2 ring-offset-background-full"
                : isSelected
                  ? "ring-2 ring-accent-500"
                  : cx("ring-1", isHovered ? "ring-border-button-hover" : "ring-border-button-default"),
            )}
          >
            <ThemePreview theme={choice} />
          </span>
          <span className="flex min-w-0 items-center gap-2 px-0.5">
            <RadioDot size="sm" selected={isSelected} />
            <span
              className={cx(
                "truncate text-body-medium",
                isSelected ? "text-text-primary" : "text-text-secondary",
              )}
            >
              {label}
            </span>
          </span>
        </>
      )}
    </AriaRadio>
  ));
}

/* --------------------------------------------------------------- page */

export function SettingsAppearance() {
  const localize = useTemplateCopy();
  const theme = useThemeMode();
  const followsSystem = useSyncExternalStore(subscribeFollowsSystem, readFollowsSystem, () => false);
  const choice: ThemeChoice = followsSystem ? "system" : theme;
  const deviceIsDark = theme === "dark";

  const accentSelection = useAccentSelection();
  // No selection is the default hue; a custom color matches no swatch.
  const accent =
    accentSelection == null ? DEFAULT_ACCENT_HUE : accentSelection.kind === "preset" ? accentSelection.hue : null;
  const [density, setDensity] = useState("comfortable");
  const [fontSize, setFontSize] = useState("default");
  const [reduceMotion, setReduceMotion] = useState(false);
  const [tooltips, setTooltips] = useState(true);

  const tiles = useRef<Partial<Record<ThemeChoice, HTMLLabelElement | null>>>({});

  // A "System" choice left over from a visit where the theme was then
  // switched by hand (the sidebar toggle) no longer holds: drop it rather
  // than flip the theme back the moment this page opens.
  // Read off the document, not `theme`: on a hydrating render that is still
  // the server's "light".
  useEffect(() => {
    const shown: ThemeMode = document.documentElement.classList.contains("dark") ? "dark" : "light";
    if (readFollowsSystem() && shown !== deviceTheme()) writeFollowsSystem(false);
  }, []);

  // While following the device: track its changes, and let go as soon as
  // something else sets a theme that does not match it.
  useEffect(() => {
    if (!followsSystem) return;
    const media = window.matchMedia(DARK_QUERY);
    const follow = () => applyTheme(media.matches ? "dark" : "light");
    const onThemeChange = (event: Event) => {
      const next = (event as CustomEvent<ThemeMode>).detail;
      if (next !== (media.matches ? "dark" : "light")) writeFollowsSystem(false);
    };
    media.addEventListener("change", follow);
    window.addEventListener(THEME_CHANGE_EVENT, onThemeChange);
    return () => {
      media.removeEventListener("change", follow);
      window.removeEventListener(THEME_CHANGE_EVENT, onThemeChange);
    };
  }, [followsSystem]);

  const selectTheme = (next: ThemeChoice) => {
    writeFollowsSystem(next === "system");
    const mode = next === "system" ? deviceTheme() : next;
    if (reduceMotion) applyTheme(mode);
    else void applyThemeWithTransition(mode, { element: tiles.current[next] ?? null });
  };

  return localize((
    <div className="@container flex w-full flex-col gap-6">
      {/* Theme */}
      <div className="flex w-full flex-col gap-2">
        <div className="flex w-full flex-col gap-0.5">
          <SettingsSectionLabel>Theme</SettingsSectionLabel>
          <p className="w-full px-3 text-body-2-regular text-text-tertiary">
            {followsSystem
              ? deviceIsDark
                ? "Following your device, which is in dark mode."
                : "Following your device, which is in light mode."
              : "Pick a theme, or let System follow your device."}
          </p>
        </div>
        <RadioGroup
          aria-label="Theme"
          orientation="horizontal"
          value={choice}
          onChange={(value) => selectTheme(value as ThemeChoice)}
          className="grid w-full grid-cols-3 gap-2.5 pt-1"
        >
          {THEME_CHOICES.map((option) => (
            <ThemeTile
              key={option.id}
              choice={option.id}
              label={option.label}
              tileRef={(node) => {
                tiles.current[option.id] = node;
              }}
            />
          ))}
        </RadioGroup>
      </div>

      {/* Accent color: a lone row, so no section label (General's Limits
          card), rather than "Accent color" over a row named "Accent". */}
      <SettingsCard>
        <AppearanceRow label="Accent color" description="Used for selection, focus and primary buttons.">
          <RadioGroup
            aria-label="Accent color"
            orientation="horizontal"
            value={accent}
            onChange={(hue) => applyAccent({ kind: "preset", hue: hue as AccentHue }, "settings_modal")}
            // On a phone the row is ~250px: 28px cells with no gap keep
            // all eight on one line (down to a 375px screen).
            className="flex-row flex-wrap gap-0 @md:gap-1"
          >
            {ACCENT_OPTIONS.map((option) => (
              <AriaRadio
                key={option.id}
                value={option.id}
                aria-label={option.label}
                className="flex size-7 cursor-pointer items-center justify-center rounded-full outline-none @md:size-8"
              >
                {({ isSelected, isFocusVisible, isHovered }) => (
                  <span
                    className={cx(
                      "relative block size-[22px] overflow-hidden rounded-full @md:size-[26px]",
                      "transition-[box-shadow,scale] duration-150 ease-out",
                      isFocusVisible &&
                        "ring-2 ring-border-focus-ring ring-offset-2 ring-offset-background-secondary-default",
                      isHovered && "scale-110",
                    )}
                    style={{
                      background: `radial-gradient(closest-side circle at 50% 50%, ${option.gloss[0]} 0%, ${option.gloss[1]} 100%)`,
                    }}
                  >
                    <AccentGloss />
                    {/* Selected: a 2px inner ring at 30% black, over the gloss. */}
                    {isSelected && (
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_0_2px_rgb(0_0_0/0.30)]"
                      />
                    )}
                  </span>
                )}
              </AriaRadio>
            ))}
          </RadioGroup>
        </AppearanceRow>
      </SettingsCard>

      {/* Interface */}
      <div className="flex w-full flex-col gap-2">
        <SettingsSectionLabel>Interface</SettingsSectionLabel>
        <SettingsCard>
          <AppearanceRow label="Density" description="Compact fits more rows into tables and lists.">
            <SegmentedControl
              aria-label="Interface density"
              selectedKeys={new Set([density])}
              onSelectionChange={(keys) => {
                const next = [...keys][0];
                if (next) setDensity(String(next));
              }}
            >
              <SegmentedControlItem id="comfortable">Comfortable</SegmentedControlItem>
              <SegmentedControlItem id="compact">Compact</SegmentedControlItem>
            </SegmentedControl>
          </AppearanceRow>
          {/* A short select stays beside its label, as on the General page. */}
          <SettingsRow label="Font size" description="Text size across the app.">
            <Select
              aria-label="Font size"
              selectedKey={fontSize}
              onSelectionChange={(key) => key != null && setFontSize(String(key))}
              className="shrink-0"
              triggerClassName="h-8 w-auto gap-1 rounded-lg px-2 py-1.5"
            >
              {FONT_SIZES.map((option) => (
                <SelectItem key={option.id} id={option.id} textValue={option.label}>
                  {option.label}
                </SelectItem>
              ))}
            </Select>
          </SettingsRow>
          <SettingsRow label="Reduce motion" description="Switch themes and open panels without animation.">
            <Switch aria-label="Reduce motion" isSelected={reduceMotion} onChange={setReduceMotion} />
          </SettingsRow>
          <SettingsRow label="Show tooltips" description="Name icon buttons when you hover them.">
            <Switch aria-label="Show tooltips" isSelected={tooltips} onChange={setTooltips} />
          </SettingsRow>
        </SettingsCard>
      </div>
    </div>
  ));
}
