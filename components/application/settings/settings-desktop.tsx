"use client";

import { useEffect, useRef, useState } from "react";
import { RiCheckLine } from "@remixicon/react";
import { useSettingsModal } from "./settings-modal-context";
import { SettingsCard, SettingsRow, SettingsSectionLabel } from "./settings-rows";
import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { Select, SelectItem } from "@/components/base/select/select";
import { Spinner } from "@/components/base/spinner/spinner";
import { Switch } from "@/components/base/switch/switch";
import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";
import { DesktopReveal, DesktopRow } from "./settings-desktop-row";
import { DesktopShortcutRow } from "./settings-desktop-shortcut";

/**
 * The settings modal's "Desktop app" page (the Desktop app group's General
 * row). Renders under the modal's title row and scroll region, on the
 * modal's 24px section rhythm.
 *
 *   Startup  open at login (and, under it, open in the background), show in
 *            the menu bar.
 *   Window   the quick entry shortcut recorder, and what the close button
 *            does. Hiding in the menu bar needs the menu bar icon, so that
 *            choice is disabled without it and falls back to minimizing.
 *   Updates  stable or beta channel, and the version row: Check for updates
 *            shows a short checking state, then "Up to date".
 *
 * The root is an `@container`, so wide controls stack under their label on
 * a phone.
 */

const SELECT_TRIGGER = "h-8 w-auto gap-1 rounded-lg px-2 py-1.5";

const APP_VERSION = "1.4.2";

type CheckState = "idle" | "checking" | "done";

export function SettingsDesktop() {
  const localize = useTemplateCopy();
  const { showSaved } = useSettingsModal();
  const [openAtLogin, setOpenAtLogin] = useState(true);
  const [startHidden, setStartHidden] = useState(false);
  const [menuBar, setMenuBar] = useState(true);
  const [closeAction, setCloseAction] = useState("menu-bar");
  const [channel, setChannel] = useState("stable");
  const [check, setCheck] = useState<CheckState>("idle");
  const checkTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (checkTimer.current) clearTimeout(checkTimer.current);
    },
    [],
  );

  const toggleMenuBar = (next: boolean) => {
    setMenuBar(next);
    if (!next && closeAction === "menu-bar") setCloseAction("minimize");
  };

  const checkForUpdates = () => {
    if (checkTimer.current) clearTimeout(checkTimer.current);
    setCheck("checking");
    checkTimer.current = setTimeout(() => setCheck("done"), 1400);
  };

  const changeChannel = (next: string) => {
    if (next === channel) return;
    if (checkTimer.current) clearTimeout(checkTimer.current);
    setChannel(next);
    setCheck("idle");
    showSaved();
  };

  const checking = check === "checking";
  const checked = check === "done";
  const onBeta = channel === "beta";

  return localize((
    <div className="@container flex w-full flex-col gap-6">
      {/* Startup */}
      <div className="flex w-full flex-col gap-2">
        <SettingsSectionLabel>Startup</SettingsSectionLabel>
        <SettingsCard>
          <SettingsRow label="Open at login" description="Start BoardUI when you sign in to your computer.">
            <Switch aria-label="Open at login" isSelected={openAtLogin} onChange={setOpenAtLogin} />
          </SettingsRow>
          <DesktopReveal open={openAtLogin}>
            <SettingsRow label="Open in the background" description="Start without showing the main window.">
              <Switch aria-label="Open in the background" isSelected={startHidden} onChange={setStartHidden} />
            </SettingsRow>
          </DesktopReveal>
          <SettingsRow label="Show in menu bar" description="Keep BoardUI one click away while it runs.">
            <Switch aria-label="Show in menu bar" isSelected={menuBar} onChange={toggleMenuBar} />
          </SettingsRow>
        </SettingsCard>
      </div>

      {/* Window */}
      <div className="flex w-full flex-col gap-2">
        <SettingsSectionLabel>Window</SettingsSectionLabel>
        <SettingsCard>
          <DesktopShortcutRow />
          <DesktopRow
            label="Close button"
            description={
              menuBar
                ? "What happens when you close the main window."
                : "Turn on the menu bar icon to hide BoardUI there."
            }
          >
            <Select
              aria-label="Close button"
              selectedKey={closeAction}
              onSelectionChange={(key) => key != null && setCloseAction(String(key))}
              disabledKeys={menuBar ? [] : ["menu-bar"]}
              triggerClassName={SELECT_TRIGGER}
            >
              <SelectItem id="menu-bar" textValue="Hide in the menu bar">
                Hide in the menu bar
              </SelectItem>
              <SelectItem id="minimize" textValue="Minimize the window">
                Minimize the window
              </SelectItem>
              <SelectItem id="quit" textValue="Quit BoardUI">
                Quit BoardUI
              </SelectItem>
            </Select>
          </DesktopRow>
        </SettingsCard>
      </div>

      {/* Updates */}
      <div className="flex w-full flex-col gap-2">
        <SettingsSectionLabel>Updates</SettingsSectionLabel>
        <SettingsCard>
          {/* A short select stays beside its label, as on the General page. */}
          <SettingsRow
            label="Update channel"
            description={
              onBeta
                ? "Early builds every week. Expect rough edges."
                : "Tested releases, about once a month."
            }
          >
            <Select
              aria-label="Update channel"
              selectedKey={channel}
              onSelectionChange={(key) => key != null && changeChannel(String(key))}
              className="shrink-0"
              triggerClassName={SELECT_TRIGGER}
            >
              <SelectItem id="stable" textValue="Stable">
                Stable
              </SelectItem>
              <SelectItem id="beta" textValue="Beta">
                Beta
              </SelectItem>
            </Select>
          </SettingsRow>
          <DesktopRow
            label={`Installed version ${APP_VERSION}`}
            live
            description={
              checking
                ? "Checking for updates…"
                : checked
                  ? onBeta
                    ? "You have the latest beta. Checked just now."
                    : "You have the latest version. Checked just now."
                  : "Last checked 2 hours ago."
            }
          >
            {checked && (
              <Chip variant="caption" color="lime" className="gap-1">
                <RiCheckLine className="size-3.5 shrink-0" aria-hidden />
                Up to date
              </Chip>
            )}
            {checking && <Spinner size="sm" aria-hidden />}
            <Button
              variant="secondary"
              size="small"
              disabled={checking}
              onClick={checkForUpdates}
            >
              {checked ? "Check again" : "Check for updates"}
            </Button>
          </DesktopRow>
        </SettingsCard>
      </div>
    </div>
  ));
}
