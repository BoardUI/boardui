"use client";

import { useTemplateCopy, useTemplateLanguageSelector } from "@/components/foundations/template-copy/template-copy";

import { useDirection } from "@/components/foundations/direction/direction";
import Link from "next/link";
import { useState, useSyncExternalStore, type ComponentType, type ReactNode } from "react";
import {
  RiBankCardLine,
  RiBankLine,
  RiBox3Line,
  RiFolder6Line,
  RiGroupLine,
  RiLogoutBoxRLine,
  RiMessage2Line,
  RiNotification3Line,
  RiPaletteLine,
  RiSchoolLine,
  RiShieldUserLine,
} from "@remixicon/react";
import {
  Button as AriaButton,
  Dialog as AriaDialog,
  DialogTrigger as AriaDialogTrigger,
  Popover as AriaPopover,
} from "react-aria-components";
import { ThemeToggle } from "@/components/application/theme/theme-toggle";
import { Avatar } from "@/components/base/avatar/avatar";
import { Counter } from "@/components/base/badges/counter";
import { ChevronDownSmall, ChevronUpDownSmall } from "@/components/foundations/icons/chevrons";
import { cx } from "@/utils/cx";

/**
 * Figma source: Board UI → sidebar profile menu (node 3823:3699).
 *
 * Dropdown opened from the sidebar's "Board team" card. Floats to the right of
 * the sidebar: white panel, 1px border/button/default, radius 14, p 4 (BoardUI's compact dropdown),
 * shadow/dropdown. Header (team avatar + name/email), three grouped sections of
 * sidebar-style rows separated by full-bleed dividers, and a "BoardUI" + version
 * footer. Rows mirror the sidebar nav item pattern (icon + label + optional
 * counter) but use the menu tokens from Figma (text/primary label,
 * background/primary/hover on hover + the selected row).
 *
 * `links` turns rows into real routes, keyed by row label ("People",
 * "Billing", ...); rows without a link stay buttons that close the menu.
 * `selected` marks the row for the current route.
 *
 * `variant="row"` draws the trigger as the sidebar's top row instead of the
 * card: the user menu's trigger with the team in it (avatar, name, up-down
 * chevron, the same hover pill). The menu then opens level with the row's top.
 */

type IconComponent = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

type MenuRow = {
  icon: IconComponent;
  label: string;
  badge?: string;
  isSelected?: boolean;
  href?: string;
};

type MenuGroup = {
  id: string;
  label?: string;
  items: MenuRow[];
};

const GROUPS: MenuGroup[] = [
  {
    id: "workspace",
    items: [
      { icon: RiBankLine, label: "View team profile" },
      { icon: RiFolder6Line, label: "Folders" },
      { icon: RiMessage2Line, label: "Messages", badge: "94" },
      { icon: RiGroupLine, label: "People" },
    ],
  },
  {
    id: "company",
    label: "Company",
    items: [
      { icon: RiBankCardLine, label: "Billing" },
      { icon: RiSchoolLine, label: "Company Details" },
      { icon: RiBox3Line, label: "Integrations" },
    ],
  },
  {
    id: "personal",
    label: "Personal",
    items: [
      { icon: RiNotification3Line, label: "Notifications" },
      { icon: RiShieldUserLine, label: "Account Details" },
      { icon: RiLogoutBoxRLine, label: "Sign out" },
    ],
  },
];

/** Label/chevron slot on the trigger: blurs + fades away as the rail collapses. */
function Collapsible({ collapsed, children }: { collapsed: boolean; children: ReactNode }) {
  const localize = useTemplateCopy();
  return localize((
    <span
      className={cx(
        "flex min-w-0 items-center overflow-hidden transition-[max-width,opacity,filter] duration-300 ease-in-out",
        collapsed ? "max-w-0 opacity-0 blur-[3px]" : "max-w-40 opacity-100 blur-0",
      )}
    >
      {children}
    </span>
  ));
}

function TeamMenuItem({ icon: Icon, label, badge, isSelected, href, onSelect }: MenuRow & { onSelect: () => void }) {
  const localize = useTemplateCopy();
  const className = cx(
    "flex w-full cursor-pointer items-center gap-2.5 rounded-2lg px-2 py-1.5 text-start outline-none transition-colors",
    isSelected
      ? "bg-background-primary-hover"
      : "hover:bg-background-primary-hover focus-visible:bg-background-primary-hover",
  );
  const body = (
    <>
      <span className="flex min-w-0 flex-1 items-center gap-2">
        <Icon className="size-5 shrink-0 text-foreground-icon-secondary" aria-hidden />
        <span className="truncate text-body-medium text-text-primary">{label}</span>
      </span>
      {badge && (
        <Counter
          color="neutral"
          className="bg-team-menu-count-background text-team-menu-count-foreground"
        >
          {badge}
        </Counter>
      )}
    </>
  );
  // A linked row is a real route (client navigation, open in a new tab);
  // the rest stay buttons that only close the menu.
  return localize(href ? (
    <Link href={href} aria-current={isSelected ? "page" : undefined} onClick={onSelect} className={className}>
      {body}
    </Link>
  ) : (
    <AriaButton type="button" aria-current={isSelected ? "page" : undefined} onPress={onSelect} className={className}>
      {body}
    </AriaButton>
  ));
}

const mobileSnapshot = () => window.matchMedia("(max-width: 639px)").matches;
const subscribeMobile = (listener: () => void) => {
  const query = window.matchMedia("(max-width: 639px)");
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
};

export function DashboardTeamMenu({
  collapsed = false,
  className,
  showThemeToggle = false,
  links,
  selected,
  variant = "card",
  suppressHover = false,
  onHoverSuppressionEnd,
}: {
  collapsed?: boolean;
  className?: string;
  /** "card", the sidebar's bottom card, or "row", the trigger for its top row. */
  variant?: "card" | "row";
  /** Row only: prevents expansion from creating a hover state under a stationary pointer. */
  suppressHover?: boolean;
  /** Row only: re-arms hover after the pointer fully leaves the trigger. */
  onHoverSuppressionEnd?: () => void;
  /** Show appearance controls inside the menu instead of the sidebar. */
  showThemeToggle?: boolean;
  /** Routes for menu rows, keyed by row label ("People", "Billing", ...). */
  links?: Partial<Record<string, string>>;
  /** Label of the row for the current route; it shows selected. */
  selected?: string;
}) {
  const localize = useTemplateCopy();
  const languageSelector = useTemplateLanguageSelector();
  const direction = useDirection();
  const [isOpen, setIsOpen] = useState(false);
  const isRow = variant === "row";
  // "right" placement assumes room to the sidebar's right (true in-flow on
  // desktop) — on mobile the sidebar can span the full viewport, so the
  // 265px panel would render off-screen. Below sm, drop into a plain
  // dropdown under the trigger instead.
  const isMobile = useSyncExternalStore(subscribeMobile, mobileSnapshot, () => false);
  // The card sits at the sidebar's bottom and the row at its top, so the menu
  // lines up with that edge of its trigger.
  const edge = isRow ? "top" : "bottom";

  return localize((
    <AriaDialogTrigger isOpen={isOpen} onOpenChange={setIsOpen}>
      {isRow ? (
        <AriaButton
          aria-label="Board team"
          onPointerLeave={() => {
            if (suppressHover) onHoverSuppressionEnd?.();
          }}
          className={cx(
            // The user menu's trigger, class for class (dashboard-user-menu.tsx
            // explains the hover pill and the rail's insets).
            "relative flex min-w-0 cursor-pointer items-center gap-2 rounded-full outline-none",
            "focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:ring-offset-2",
            "before:pointer-events-none before:absolute before:-inset-x-1.5 before:-inset-y-[5px] before:rounded-full before:border-2 before:border-transparent before:transition-colors before:duration-150",
            !suppressHover && "hover:before:border-border-sidebar-profile-hover",
            collapsed && "w-9 justify-center gap-0 before:-inset-x-[3px]",
            className,
          )}
        >
          <Avatar size="md" color="blue" src="/brand/boardui_logo_circle.webp" alt="Board team" />
          <Collapsible collapsed={collapsed}>
            <span className="flex items-center gap-0.5">
              <span className="text-body-medium whitespace-nowrap text-text-primary">Board team</span>
              <ChevronUpDownSmall className="size-4 shrink-0 text-foreground-icon-tertiary" />
            </span>
          </Collapsible>
        </AriaButton>
      ) : (
      <AriaButton
        aria-label="Board team"
        className={cx(
          "flex cursor-pointer items-center overflow-hidden outline-none",
          "border-2 border-transparent hover:border-border-button-hover",
          "transition-[width,background-color,border-color,padding] duration-300 ease-in-out",
          "focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:ring-offset-2",
          // Figma (sidebars, node 5319:16025): 236×56, pl 10, pr 16, py 8. The
          // 2px hover outline is a border, so the padding is that much less.
          collapsed
            ? "size-9 justify-start rounded-full bg-transparent p-0"
            : "w-full justify-between rounded-xl bg-background-tertiary-default py-1.5 pe-3.5 ps-2",
          className,
        )}
      >
        <span className="flex min-w-0 items-center gap-2">
          <Avatar size="md" color="blue" src="/brand/boardui_logo_circle.webp" alt="Board team" />
          <Collapsible collapsed={collapsed}>
            <span className="flex min-w-0 flex-col items-start justify-center">
              <span className="text-body-medium whitespace-nowrap text-text-primary">Board team</span>
              <span className="text-body-regular whitespace-nowrap text-text-secondary">hi@boardui.com</span>
            </span>
          </Collapsible>
        </span>
        <Collapsible collapsed={collapsed}>
          <ChevronDownSmall
            className={cx("size-4 shrink-0 text-text-secondary transition-transform duration-200 ease", isOpen && "rotate-180")}
          />
        </Collapsible>
      </AriaButton>
      )}

      <AriaPopover
        placement={isMobile ? "bottom start" : direction === "rtl" ? `left ${edge}` : `right ${edge}`}
        offset={8}
        className={cx(
          "w-[265px] max-w-[calc(100vw-32px)] overflow-y-auto",
          isRow ? "origin-top-left" : "origin-bottom-left",
          "rounded-[14px] border border-border-button-default bg-background-primary-default p-1 shadow-dropdown",
          "transition duration-150 ease-out",
          "data-[entering]:opacity-0 data-[entering]:scale-95 data-[entering]:blur-[2px]",
          "data-[exiting]:opacity-0 data-[exiting]:scale-95 data-[exiting]:blur-[2px]",
        )}
      >
        <AriaDialog aria-label="Board team menu" className="flex flex-col gap-1 outline-none">
          {/* Header */}
          <div className="flex w-full items-center gap-2 px-2 pt-1">
            <Avatar size="md" color="blue" src="/brand/boardui_logo_circle.webp" alt="Board team" />
            <div className="flex min-w-0 flex-col items-start justify-center">
              <span className="text-body-medium whitespace-nowrap text-text-primary">Board team</span>
              <span className="text-body-regular whitespace-nowrap text-text-secondary">hi@boardui.com</span>
            </div>
          </div>

          {/* Grouped sidebar-style rows */}
          <div className="flex w-full flex-col">
            {GROUPS.map((group, index) => (
              <Group
                key={group.id}
                group={group}
                showDivider={index > 0}
                links={links}
                selected={selected}
                onSelect={() => setIsOpen(false)}
              >
                {showThemeToggle && group.id === "personal" && (
                  <div className="flex w-full items-center justify-between gap-2.5 rounded-2lg px-2 py-0.5">
                    <span className="flex min-w-0 flex-1 items-center gap-2">
                      <RiPaletteLine className="size-5 shrink-0 text-foreground-icon-secondary" aria-hidden />
                      <span className="truncate text-body-medium text-text-primary">Appearance</span>
                    </span>
                    <ThemeToggle appearance="segmented" size="small" className="shrink-0" />
                  </div>
                )}
                {group.id === "personal" && languageSelector}
              </Group>
            ))}
          </div>

          {/* Footer */}
          <div className="flex w-full items-center justify-between px-2 py-1">
            <span className="text-body-2-medium whitespace-nowrap text-text-tertiary">BoardUI</span>
            <span className="inline-flex items-center justify-center rounded-sm bg-background-tertiary-default px-1 py-px text-body-2-medium whitespace-nowrap text-text-tertiary">
              v1.0.1
            </span>
          </div>
        </AriaDialog>
      </AriaPopover>
    </AriaDialogTrigger>
  ));
}

function Group({
  group,
  showDivider,
  links,
  selected,
  onSelect,
  children,
}: {
  group: MenuGroup;
  showDivider: boolean;
  links?: Partial<Record<string, string>>;
  selected?: string;
  onSelect: () => void;
  children?: ReactNode;
}) {
  const localize = useTemplateCopy();
  return localize((
    <>
      {showDivider && <div className="-mx-1 my-1 h-px bg-border-button-default" />}
      <div className={cx("flex w-full flex-col gap-1", group.label && "pt-1")}>
        {group.label && (
          <span className="px-2 text-body-medium text-text-secondary">{group.label}</span>
        )}
        <div className="flex w-full flex-col gap-1">
          {group.items.map((item) => (
            <TeamMenuItem
              key={item.label}
              {...item}
              href={links?.[item.label]}
              isSelected={item.isSelected || (selected !== undefined && selected === item.label)}
              onSelect={onSelect}
            />
          ))}
          {children}
        </div>
      </div>
    </>
  ));
}
