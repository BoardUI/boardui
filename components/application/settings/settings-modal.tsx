"use client";

import { useDirection } from "@/components/foundations/direction/direction";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import {
  RiBankCardLine,
  RiBookOpenLine,
  RiCheckboxCircleFill,
  RiCloseLine,
  RiCodeBlock,
  RiDatabase2Line,
  RiGitMergeLine,
  RiOrganizationChart,
  RiPaletteLine,
  RiPlugLine,
  RiSchoolLine,
  RiSettings6Line,
  RiSettingsLine,
  RiToolsFill,
  RiStore2Line,
} from "@remixicon/react";
import { ScrollFade, useScrollFade } from "@/components/foundations/scroll-fade/scroll-fade";
import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";
import { restoreAccent } from "@/components/application/theme/accent";
import { SettingsAppearance } from "./settings-appearance";
import { SettingsBilling } from "./settings-billing";
import { SettingsDesktop } from "./settings-desktop";
import { SettingsDeveloper } from "./settings-developer";
import { SettingsGeneral } from "./settings-general";
import { SettingsGit } from "./settings-git";
import { SettingsModalContext } from "./settings-modal-context";
import { SettingsPlugins } from "./settings-plugins";
import { SettingsProfile } from "./settings-profile";
import { SettingsRules } from "./settings-rules";
import { SettingsSkills } from "./settings-skills";
import { SettingsStorage } from "./settings-storage";
import { SettingsTools } from "./settings-tools";

/**
 * Figma sources: Board UI → "Settings/Profile" (node 4081:13943) and
 * "Settings/General" (node 4079:13037).
 *
 * The app-wide settings modal, opened from any sidebar's "Settings" item.
 *
 * Shell (1:1 with Figma):
 *   backdrop  color/bg_separator — black at 20%.
 *   panel     871×614 (max-height 614), radius/3xl (24px), white, shadow/xs.
 *   rail      240px desktop / 192px compact, bg background/secondary, 1px right border, p 10 —
 *             same group/item recipe as the board-team dropdown menus
 *             (label pl-8, items p-8 radius/2lg icon-20 + body-medium),
 *             selected row bg background/secondary/hover.
 *   content   px 32 (px 16 below sm), title row fixed,
 *             the page itself scrolls when taller than the shell (General).
 *
 * Open/close animation: the panel fades + blurs in from scale 0.85 (300ms),
 * the backdrop cross-fades; the same transition plays in reverse on close,
 * and the modal unmounts only after the exit transition finishes.
 *
 * Pages: every rail row opens a working page. Settings holds General,
 * Profile, Appearance, Billing, Rules and Workflows, Tools and Storage;
 * Desktop app holds General, Plugins and Developer; Customize holds Skills
 * and Git. Marketplace joins the rail only when its pane is passed in. Each
 * page renders under the modal's own title row and scroll region, and can
 * raise the "Saved" toast or close the modal through `useSettingsModal()`
 * (settings-modal-context.tsx).
 */

export type SettingsPage =
  | "general"
  | "profile"
  | "marketplace"
  | "appearance"
  | "billing"
  | "rules"
  | "tools"
  | "storage"
  | "desktop-general"
  | "plugins"
  | "developer"
  | "skills"
  | "git";

export interface SettingsModalProps {
  /** Controlled open state, owned by the host page, sidebar, or menu. */
  isOpen: boolean;
  /** Called by the backdrop, close button, and Escape key. */
  onClose: () => void;
  /** Page selected each time the modal opens. */
  defaultPage?: SettingsPage;
  /** Optional product artwork used by the animated Current plan card. */
  planArtSrc?: string;
  /** Optional marketplace pane, including its own fixed header and scroll region. */
  marketplace?: ReactNode;
  /**
   * Where the Billing page's "View all invoices" goes, e.g. a full billing
   * route in your app. Without it the link is left out.
   */
  billingHref?: string;
}

type IconComponent = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

interface NavEntry {
  label: string;
  icon: IconComponent;
  page: SettingsPage;
}

const NAV_GROUPS: { label: string; items: NavEntry[] }[] = [
  {
    label: "Settings",
    items: [
      { label: "General", icon: RiSettings6Line, page: "general" },
      { label: "Profile", icon: RiSchoolLine, page: "profile" },
      { label: "Marketplace", icon: RiStore2Line, page: "marketplace" },
      { label: "Appearance", icon: RiPaletteLine, page: "appearance" },
      { label: "Billing", icon: RiBankCardLine, page: "billing" },
      { label: "Rules and Workflows", icon: RiOrganizationChart, page: "rules" },
      { label: "Tools", icon: RiToolsFill, page: "tools" },
      { label: "Storage", icon: RiDatabase2Line, page: "storage" },
    ],
  },
  {
    label: "Desktop app",
    items: [
      { label: "General", icon: RiSettingsLine, page: "desktop-general" },
      { label: "Plugins", icon: RiPlugLine, page: "plugins" },
      { label: "Developer", icon: RiCodeBlock, page: "developer" },
    ],
  },
  {
    label: "Customize",
    items: [
      { label: "Skills", icon: RiBookOpenLine, page: "skills" },
      { label: "Git", icon: RiGitMergeLine, page: "git" },
    ],
  },
];

const PAGE_TITLES: Record<SettingsPage, string> = {
  general: "General",
  profile: "Profile",
  storage: "Storage",
  tools: "Tools",
  marketplace: "Marketplace",
  appearance: "Appearance",
  billing: "Billing",
  rules: "Rules and Workflows",
  "desktop-general": "Desktop app",
  plugins: "Plugins",
  developer: "Developer",
  skills: "Skills",
  git: "Git",
};

export function SettingsModal({
  isOpen,
  onClose,
  defaultPage = "general",
  planArtSrc,
  marketplace,
  billingHref,
}: SettingsModalProps) {
  const direction = useDirection();
  // Only the modal's own chrome is translated, one string at a time: the pages
  // and the marketplace pane bring their own copy.
  const localize = useTemplateCopy();
  const [page, setPage] = useState<SettingsPage>(defaultPage);
  // Every page is built in; Marketplace only exists once its pane is passed in.
  const hasPage = (id: SettingsPage) => id !== "marketplace" || marketplace != null;

  // The Appearance page's accent pick is stored. Putting it back here, where
  // the modal mounts (closed), keeps the component self-contained in customer
  // projects. BoardUI itself also does it before first paint, to avoid a flash.
  useEffect(() => {
    restoreAccent();
  }, []);

  // Mount/visible two-phase state so both the enter and the exit play the
  // full fade + blur + scale transition before the DOM goes away.
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const unmountTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // "Saved" toast — floats half-out of the panel's bottom edge for ~2s
  // whenever a profile field commits a change (Enter / blur). Three phases
  // so the motion is directional: it rises in from below ("hidden" starting
  // offset) and keeps drifting upward while fading out ("leaving" offset).
  const [savedPhase, setSavedPhase] = useState<"hidden" | "shown" | "leaving">("hidden");
  const savedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showSavedToast = useCallback(() => {
    if (savedTimer.current) clearTimeout(savedTimer.current);
    setSavedPhase("shown");
    savedTimer.current = setTimeout(() => {
      setSavedPhase("leaving");
      // Reset to the below-the-edge start once the fade-out finished, so the
      // next save rises in from the bottom again (invisible: opacity 0 → 0).
      savedTimer.current = setTimeout(() => setSavedPhase("hidden"), 220);
    }, 2000);
  }, []);
  const modalActions = useMemo(() => ({ showSaved: showSavedToast, close: onClose }), [showSavedToast, onClose]);

  // Layered top fade over the scrolling page (blur + surface wash) so rows
  // dissolve under the title row instead of cutting sharply.
  const fade = useScrollFade();
  const resetFade = fade.reset;
  const selectPage = (next: SettingsPage) => {
    setPage(next);
    resetFade();
  };

  useEffect(() => {
    if (isOpen) {
      if (unmountTimer.current) clearTimeout(unmountTimer.current);
      // Marketplace without its pane falls back to General.
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the open transition resets the page (pre-existing pattern)
      setPage(hasPage(defaultPage) ? defaultPage : "general");
      resetFade();
      setMounted(true);
      // Double rAF: the panel must commit its hidden state before the
      // transition to visible starts, or the browser skips the animation.
      requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
    } else {
      setVisible(false);
      setSavedPhase("hidden");
      unmountTimer.current = setTimeout(() => setMounted(false), 320);
    }
    return () => {
      if (unmountTimer.current) clearTimeout(unmountTimer.current);
      if (savedTimer.current) clearTimeout(savedTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- defaultPage only matters at the open transition
  }, [isOpen]);

  // Escape closes; focus moves into the dialog on open.
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    panelRef.current?.focus();
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!mounted || typeof document === "undefined") return null;

  // Page ids are compared here, outside the markup, so the site's copy
  // catalog never mistakes them for display text.
  const listed = (item: NavEntry) => item.page !== "marketplace" || marketplace != null;
  const marketplaceOpen = page === "marketplace" && marketplace != null;
  const pageBody =
    page === "profile" ? (
      <SettingsProfile onSaved={showSavedToast} />
    ) : page === "storage" ? (
      <SettingsStorage />
    ) : page === "tools" ? (
      <SettingsTools />
    ) : page === "appearance" ? (
      <SettingsAppearance />
    ) : page === "billing" ? (
      <SettingsBilling billingHref={billingHref} />
    ) : page === "rules" ? (
      <SettingsRules />
    ) : page === "desktop-general" ? (
      <SettingsDesktop />
    ) : page === "plugins" ? (
      <SettingsPlugins />
    ) : page === "developer" ? (
      <SettingsDeveloper />
    ) : page === "skills" ? (
      <SettingsSkills />
    ) : page === "git" ? (
      <SettingsGit />
    ) : (
      <SettingsGeneral planArtSrc={planArtSrc} />
    );
  // General, Profile, Tools and Storage carry their own section rhythm; the
  // other pages return their sections bare and take the modal's 24px stack.
  const stacked = page !== "general" && page !== "profile" && page !== "tools" && page !== "storage";

  return createPortal(
    <div dir={direction} className="fixed inset-0 z-100 flex items-center justify-center p-4" role="presentation">
      {/* Backdrop — dark-mode modal reference uses black at 70%. */}
      <button
        type="button"
        aria-label={localize("Close settings")}
        tabIndex={-1}
        onClick={onClose}
        className={cx(
          "absolute inset-0 cursor-default bg-black/70 transition-opacity duration-300 ease-out",
          visible ? "opacity-100" : "opacity-0",
        )}
      />

      {/* Animated wrapper — carries the open/close transition for the panel
          AND the saved toast, which straddles the panel's bottom edge and so
          must live outside the panel's overflow-clip. */}
      <div
        className={cx(
          "relative",
          // Kept light on purpose: an 8px blur over the full 871×614 panel
          // forces a huge re-filter every frame of the scale-down, which is
          // what made the close stutter. 4px + GPU promotion stays smooth.
          "transform-gpu transition-[opacity,transform,filter] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-[opacity,transform,filter]",
          visible ? "scale-100 opacity-100 blur-0" : "scale-[0.85] opacity-0 blur-[4px]",
        )}
      >
      {/* Panel */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={localize("Settings")}
        tabIndex={-1}
        className={cx(
          "relative flex h-[614px] max-h-[calc(100dvh-32px)] w-[871px] max-w-[calc(100vw-32px)]",
          // overflow-CLIP, not hidden: hidden boxes are still programmatically
          // scrollable, so focusing a switch's hidden input in a row clipped
          // by the inner scroller made the browser scroll-reveal it through
          // the panel too — shifting the whole modal content up with no way
          // back. clip forbids scrolling outright.
          "overflow-clip rounded-3xl bg-background-full shadow-xs outline-none",
        )}
      >
        {/* Nav rail — the board-team dropdown group/item recipe */}
        <nav
          aria-label={localize("Settings sections")}
          className="flex w-14 shrink-0 flex-col gap-5 overflow-y-auto border-e border-separator-border bg-background-secondary-default p-2.5 sm:w-48 lg:w-60"
        >
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="flex w-full flex-col gap-1.5 pt-1">
              <span className="hidden ps-2 text-body-medium text-text-secondary sm:block">{localize(group.label)}</span>
              <div className="flex w-full flex-col gap-1">
                {group.items.filter(listed).map((item) => {
                  const selected = item.page === page;
                  const label = localize(item.label);
                  return (
                    <button
                      key={`${group.label}:${item.label}`}
                      type="button"
                      aria-label={label}
                      title={label}
                      aria-current={selected ? "page" : undefined}
                      onClick={() => selectPage(item.page)}
                      className={cx(
                        "flex w-full cursor-pointer items-center gap-2 rounded-2lg p-2 text-start",
                        "outline-none transition-colors duration-150 ease focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                        selected
                          ? "bg-background-secondary-hover"
                          : "hover:bg-background-secondary-hover/60",
                      )}
                    >
                      <item.icon className="size-5 shrink-0 text-foreground-icon-secondary" aria-hidden />
                      <span
                        className={cx(
                          "hidden truncate text-body-medium sm:block",
                          selected ? "text-text-primary" : "text-text-secondary",
                        )}
                      >
                        {label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Content pane — fixed title row, scrollable page below */}
        <SettingsModalContext.Provider value={modalActions}>
        <div className="flex min-w-0 flex-1 flex-col">
          {marketplaceOpen ? marketplace : <>
          {/* Storage keeps a tighter title gap: its page already carries
              10px of scroll-safe headroom for the upload progress badge, so
              the shared pb-3 read as a double margin above the dropzone. */}
          <div
            className={cx(
              "flex shrink-0 items-center justify-between px-4 pt-8 sm:px-8",
              page === "storage" ? "pb-1.5" : "pb-3",
            )}
          >
            <h2 className="text-title-3-medium text-text-primary">{localize(PAGE_TITLES[page])}</h2>
            <button
              type="button"
              aria-label={localize("Close settings")}
              onClick={onClose}
              className={cx(
                "flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full",
                "bg-background-tertiary-default text-foreground-icon-secondary",
                "transition-colors duration-150 ease hover:bg-background-tertiary-hover",
                "outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
              )}
            >
              <RiCloseLine className="size-4" aria-hidden />
            </button>
          </div>
          <div className="relative min-h-0 flex-1">
            {/* Keyed by page: every switch starts at the top. */}
            <div key={page} className="h-full overflow-y-auto px-4 pb-8 sm:px-8" onScroll={fade.onScroll}>
              {stacked ? <div className="flex w-full flex-col gap-6">{pageBody}</div> : pageBody}
            </div>
            {/* Progressive top fade: blur layers plus a wash of the panel's
                own surface, easing in over the first 24px scrolled. */}
            <ScrollFade progress={fade.progress} surfaceClassName="from-background-full" />
          </div>
          </>}
        </div>
        </SettingsModalContext.Provider>
      </div>

      {/* Saved toast — straddles the panel's bottom edge, half in / half out. */}
      <div
        aria-live="polite"
        className={cx(
          "pointer-events-none absolute bottom-0 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1",
          "rounded-full border border-border-button-default bg-background-primary-default py-1 pe-2.5 ps-1.5 shadow-dropdown",
          "transition-[opacity,transform,filter] duration-200 ease-out",
          savedPhase === "shown" && "translate-y-1/2 opacity-100 scale-100 blur-0",
          // Starts below the resting spot, rises in; keeps drifting up on exit.
          savedPhase === "hidden" && "translate-y-[calc(50%+12px)] opacity-0 scale-90 blur-[2px]",
          savedPhase === "leaving" && "translate-y-[calc(50%-10px)] opacity-0 scale-90 blur-[2px]",
        )}
      >
        <RiCheckboxCircleFill className="size-4 shrink-0 text-lime-600" aria-hidden />
        <span className="text-body-2-medium whitespace-nowrap text-text-primary">{localize("Saved")}</span>
      </div>
      </div>
    </div>,
    document.body,
  );
}
