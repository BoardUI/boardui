"use client";

import { useEffect, useRef, useState } from "react";
import { useSettingsModal } from "./settings-modal-context";
import { SettingsCard, SettingsRow, SettingsSectionLabel } from "./settings-rows";
import { Button } from "@/components/base/buttons/button";
import { AlertDialog } from "@/components/base/modal/modal";
import { Switch } from "@/components/base/switch/switch";
import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";
import { INSTALLED_PLUGINS, type InstalledPlugin, type Plugin } from "./settings-plugins-data";
import { PluginsMarketplace } from "./settings-plugins-marketplace";
import { PluginRow, PluginsEmptyState, type PluginAction } from "./settings-plugins-parts";

/**
 * The settings modal's "Plugins" page (the Desktop app group). Renders under
 * the modal's title row and scroll region, on the modal's 24px rhythm.
 *
 *   Installed  each plugin's icon tile, name, version and publisher, what it
 *              does, a switch and a menu (Update when one waits, Show in
 *              marketplace, Uninstall, which asks first). One plugin starts
 *              with an update waiting: its row says which version and has
 *              an Update button, with a short busy state before the
 *              confirmation line. "Browse marketplace" opens the catalog.
 *   Settings   update automatically (turning it on installs what waits) and
 *              ask before a plugin reads files.
 *
 * The root is an `@container`: icon tiles show from 320px and the row's
 * Update button from 448px (narrower, Update lives in the row's menu).
 */

const UPDATE_DELAY_MS = 1200;
const INSTALL_DELAY_MS = 900;

export function SettingsPlugins() {
  const localize = useTemplateCopy();
  const { showSaved } = useSettingsModal();
  const [plugins, setPlugins] = useState<InstalledPlugin[]>(INSTALLED_PLUGINS);
  const [updating, setUpdating] = useState<string[]>([]);
  const [installing, setInstalling] = useState<string[]>([]);
  const [autoUpdate, setAutoUpdate] = useState(false);
  const [askBeforeFiles, setAskBeforeFiles] = useState(true);
  const [marketplaceOpen, setMarketplaceOpen] = useState(false);
  const [marketplaceQuery, setMarketplaceQuery] = useState("");
  // The dialog keeps its last target through the exit transition.
  const [uninstallTarget, setUninstallTarget] = useState<InstalledPlugin | null>(null);
  const [uninstallOpen, setUninstallOpen] = useState(false);

  // Every pending update or install, cleared if the page unmounts first.
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);
  const later = (ms: number, run: () => void) => {
    const id = setTimeout(() => {
      timers.current.delete(id);
      run();
    }, ms);
    timers.current.add(id);
  };

  const startUpdate = (id: string) => {
    if (updating.includes(id)) return;
    setUpdating((list) => [...list, id]);
    later(UPDATE_DELAY_MS, () => {
      setPlugins((list) =>
        list.map((plugin) =>
          plugin.id === id && plugin.update
            ? { ...plugin, version: plugin.update.version, updatedTo: plugin.update.version, update: undefined }
            : plugin,
        ),
      );
      setUpdating((list) => list.filter((item) => item !== id));
    });
  };

  const changeAutoUpdate = (next: boolean) => {
    setAutoUpdate(next);
    if (next) plugins.filter((plugin) => plugin.update).forEach((plugin) => startUpdate(plugin.id));
  };

  const install = (plugin: Plugin) => {
    if (installing.includes(plugin.id)) return;
    setInstalling((list) => [...list, plugin.id]);
    later(INSTALL_DELAY_MS, () => {
      setPlugins((list) => (list.some((p) => p.id === plugin.id) ? list : [...list, { ...plugin, enabled: true }]));
      setInstalling((list) => list.filter((item) => item !== plugin.id));
    });
  };

  const openMarketplace = (query = "") => {
    setMarketplaceQuery(query);
    setMarketplaceOpen(true);
  };

  const act = (plugin: InstalledPlugin, action: PluginAction) => {
    if (action === "update") startUpdate(plugin.id);
    else if (action === "marketplace") openMarketplace(plugin.name);
    else {
      setUninstallTarget(plugin);
      setUninstallOpen(true);
    }
  };

  const confirmUninstall = () => {
    if (!uninstallTarget) return;
    setPlugins((list) => list.filter((plugin) => plugin.id !== uninstallTarget.id));
    setUpdating((list) => list.filter((item) => item !== uninstallTarget.id));
    showSaved();
  };

  const enabledCount = plugins.filter((plugin) => plugin.enabled).length;

  return localize((
    <div className="@container flex w-full flex-col gap-6">
      {/* Installed */}
      <div className="flex w-full flex-col gap-2">
        <div className="flex w-full flex-wrap items-end justify-between gap-x-3 gap-y-2">
          <div className="flex min-w-0 flex-col gap-0.5">
            <SettingsSectionLabel>Installed</SettingsSectionLabel>
            <p className="w-full px-3 text-body-2-regular text-text-tertiary">
              {plugins.length === 0
                ? "Plugins add tools that run inside the desktop app."
                : plugins.length === 1
                  ? `1 plugin, ${enabledCount} on.`
                  : `${plugins.length} plugins, ${enabledCount} on.`}
            </p>
          </div>
          <Button variant="secondary" size="small" className="shrink-0" onClick={() => openMarketplace()}>
            Browse marketplace
          </Button>
        </div>

        {plugins.length === 0 ? (
          <PluginsEmptyState
            title="No plugins installed"
            description="Find tools for code review, design handoff, notes and more in the marketplace."
          >
            <Button variant="secondary" size="small" onClick={() => openMarketplace()}>
              Browse marketplace
            </Button>
          </PluginsEmptyState>
        ) : (
          <SettingsCard>
            {plugins.map((plugin) => (
              <PluginRow
                key={plugin.id}
                plugin={plugin}
                updating={updating.includes(plugin.id)}
                onToggle={(enabled) =>
                  setPlugins((list) => list.map((p) => (p.id === plugin.id ? { ...p, enabled } : p)))
                }
                onAction={(action) => act(plugin, action)}
              />
            ))}
          </SettingsCard>
        )}
      </div>

      {/* Settings */}
      <div className="flex w-full flex-col gap-2">
        <SettingsSectionLabel>Settings</SettingsSectionLabel>
        <SettingsCard>
          <SettingsRow
            label="Update automatically"
            description="Install new plugin versions in the background, without asking."
          >
            <Switch aria-label="Update automatically" isSelected={autoUpdate} onChange={changeAutoUpdate} />
          </SettingsRow>
          <SettingsRow
            label="Ask before reading files"
            description="A plugin asks once per project before it can read your files."
          >
            <Switch aria-label="Ask before reading files" isSelected={askBeforeFiles} onChange={setAskBeforeFiles} />
          </SettingsRow>
        </SettingsCard>
      </div>

      <PluginsMarketplace
        isOpen={marketplaceOpen}
        onOpenChange={setMarketplaceOpen}
        initialQuery={marketplaceQuery}
        installedIds={plugins.map((plugin) => plugin.id)}
        installingIds={installing}
        onInstall={install}
      />

      <AlertDialog
        isOpen={uninstallOpen}
        onOpenChange={setUninstallOpen}
        title={`Uninstall the ${localize(uninstallTarget?.name ?? "")} plugin?`}
        description="It stops running right away and its settings are removed. You can install it again from the marketplace."
        confirmLabel={localize("Uninstall")}
        cancelLabel={localize("Cancel")}
        onConfirm={confirmUninstall}
      />
    </div>
  ));
}
