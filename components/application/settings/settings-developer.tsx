"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { RiAddLine, RiCheckLine, RiFileCodeLine, RiFolderOpenLine, RiRestartLine } from "@remixicon/react";
import { useSettingsModal } from "./settings-modal-context";
import { SettingsCard, SettingsRow, SettingsSectionLabel } from "./settings-rows";
import { StatusDot } from "@/components/base/badges/status-dot";
import { Button } from "@/components/base/buttons/button";
import { Kbd } from "@/components/base/kbd/kbd";
import { AlertDialog } from "@/components/base/modal/modal";
import { Select, SelectItem } from "@/components/base/select/select";
import { SpinnerGlyph } from "@/components/base/spinner/spinner";
import { Switch } from "@/components/base/switch/switch";
import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";
import {
  DEVELOPER_CONFIG_PATH,
  DEVELOPER_DEFAULTS,
  DEVELOPER_INITIAL,
  DEVELOPER_LOG_LEVELS,
  DEVELOPER_LOGS_PATH,
  DEVELOPER_SERVER_ADDRESS,
  DEVELOPER_SERVER_PORT,
  DEVELOPER_TOKENS,
  type DeveloperLogLevel,
  type DeveloperPrefs,
  type DeveloperToken,
} from "./settings-developer-data";
import {
  DeveloperCode,
  DeveloperCopyField,
  DeveloperReveal,
  DeveloperRow,
  DeveloperSectionHeader,
  DeveloperTokenRow,
  DeveloperTokensEmpty,
  type DeveloperTokenAction,
} from "./settings-developer-parts";
import { DeveloperTokenModal } from "./settings-developer-token-modal";

/**
 * The settings modal's "Developer" page. Renders under the modal's title row
 * and scroll region, on the modal's 24px section rhythm.
 *
 *   Developer mode   the switch, and under it (while on) raw tool call
 *                    details and the inspector shortcut.
 *   Local server     the switch with a short starting state, then the
 *                    address to copy while it runs.
 *   Logs and config  log level, the logs folder, the config file path.
 *   Access tokens    personal access tokens: generate (the secret is shown
 *                    once), regenerate, revoke; an empty state once none
 *                    are left.
 *   Reset            puts every setting above back to its default, after a
 *                    confirmation, and raises the modal's "Saved" toast.
 *
 * The root is an `@container`, so wide controls stack under their label on
 * a phone.
 */

const SELECT_TRIGGER = "h-8 w-auto gap-1 rounded-lg px-2 py-1.5";

/** How long the server "starts" and the folder button reads "Opened". */
const SERVER_START_MS = 900;
const FLASH_MS = 1600;

export function SettingsDeveloper() {
  const localize = useTemplateCopy();
  const { showSaved } = useSettingsModal();
  const [prefs, setPrefs] = useState<DeveloperPrefs>(DEVELOPER_INITIAL);
  const [starting, setStarting] = useState(false);
  const [logsOpened, setLogsOpened] = useState(false);
  const [tokens, setTokens] = useState<DeveloperToken[]>(DEVELOPER_TOKENS);
  const [tokenDialog, setTokenDialog] = useState<{
    open: boolean;
    regenerate: DeveloperToken | null;
    session: number;
  }>({ open: false, regenerate: null, session: 0 });
  const [revokeOpen, setRevokeOpen] = useState(false);
  const [revokeTarget, setRevokeTarget] = useState<DeveloperToken | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  const serverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const logsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (serverTimer.current) clearTimeout(serverTimer.current);
      if (logsTimer.current) clearTimeout(logsTimer.current);
    },
    [],
  );

  const setPref =
    <K extends keyof DeveloperPrefs>(key: K) =>
    (value: DeveloperPrefs[K]) =>
      setPrefs((prev) => ({ ...prev, [key]: value }));

  const toggleServer = (on: boolean) => {
    setPref("server")(on);
    if (serverTimer.current) clearTimeout(serverTimer.current);
    setStarting(on);
    if (on) serverTimer.current = setTimeout(() => setStarting(false), SERVER_START_MS);
  };

  const openLogs = () => {
    setLogsOpened(true);
    if (logsTimer.current) clearTimeout(logsTimer.current);
    logsTimer.current = setTimeout(() => setLogsOpened(false), FLASH_MS);
  };

  const openTokenDialog = (regenerate: DeveloperToken | null) =>
    setTokenDialog((prev) => ({ open: true, regenerate, session: prev.session + 1 }));

  const saveToken = (token: DeveloperToken) =>
    setTokens((prev) =>
      prev.some((item) => item.id === token.id)
        ? prev.map((item) => (item.id === token.id ? token : item))
        : [token, ...prev],
    );

  const onTokenAction = (token: DeveloperToken) => (action: DeveloperTokenAction) => {
    if (action === "regenerate") {
      openTokenDialog(token);
    } else {
      setRevokeTarget(token);
      setRevokeOpen(true);
    }
  };

  const resetAll = () => {
    if (serverTimer.current) clearTimeout(serverTimer.current);
    setStarting(false);
    setPrefs(DEVELOPER_DEFAULTS);
    showSaved();
  };

  const level = DEVELOPER_LOG_LEVELS.find((item) => item.id === prefs.logLevel) ?? DEVELOPER_LOG_LEVELS[2];
  const takenNames = tokens
    .filter((token) => token.id !== tokenDialog.regenerate?.id)
    .map((token) => token.name.toLowerCase());

  let serverStatus: ReactNode;
  if (prefs.server && starting) {
    serverStatus = (
      <span className="flex items-center gap-1.5">
        <SpinnerGlyph size="xs" className="shrink-0" />
        <span>Starting…</span>
      </span>
    );
  } else if (prefs.server) {
    serverStatus = (
      <span className="flex items-center gap-1.5">
        <StatusDot color="green" />
        <span>{`Running on port ${DEVELOPER_SERVER_PORT}`}</span>
      </span>
    );
  } else {
    serverStatus = "Let scripts and editors on this computer control BoardUI.";
  }

  return localize((
    <div className="@container flex w-full flex-col gap-6">
      {/* Developer mode */}
      <SettingsCard>
        <DeveloperRow
          label="Developer mode"
          description="Show extra detail for building on BoardUI."
          stack={false}
          divider={false}
        >
          <Switch aria-label="Developer mode" isSelected={prefs.developerMode} onChange={setPref("developerMode")} />
        </DeveloperRow>
        <DeveloperReveal open={prefs.developerMode}>
          <SettingsRow label="Tool call details" description="Show raw inputs and outputs under each tool call.">
            <Switch aria-label="Tool call details" isSelected={prefs.toolDetails} onChange={setPref("toolDetails")} />
          </SettingsRow>
          <DeveloperRow
            label="Inspector"
            description="Requests, timings and agent state for the open chat."
            stack={false}
          >
            {/* One pill, like the sidebar's search shortcut. */}
            <span className="flex items-center">
              <span className="sr-only">Option Command I</span>
              <Kbd aria-hidden dir="ltr" className="bg-kbd-background/60">
                ⌥⌘I
              </Kbd>
            </span>
          </DeveloperRow>
        </DeveloperReveal>
      </SettingsCard>

      {/* Local API server */}
      <div className="flex w-full flex-col gap-2">
        <SettingsSectionLabel>Local API server</SettingsSectionLabel>
        <SettingsCard>
          <DeveloperRow label="Accept API requests" description={serverStatus} stack={false} divider={false} live>
            <Switch aria-label="Accept API requests" isSelected={prefs.server} onChange={toggleServer} />
          </DeveloperRow>
          <DeveloperReveal open={prefs.server}>
            <DeveloperRow label="Server address" description="Send requests here with an access token.">
              <DeveloperCopyField value={DEVELOPER_SERVER_ADDRESS} label="Copy server address" />
            </DeveloperRow>
          </DeveloperReveal>
        </SettingsCard>
      </div>

      {/* Logs and config */}
      <div className="flex w-full flex-col gap-2">
        <SettingsSectionLabel>Logs and config</SettingsSectionLabel>
        <SettingsCard>
          <DeveloperRow label="Log level" description={level.description}>
            <Select
              aria-label="Log level"
              selectedKey={prefs.logLevel}
              onSelectionChange={(key) => key != null && setPref("logLevel")(key as DeveloperLogLevel)}
              triggerClassName={SELECT_TRIGGER}
            >
              {DEVELOPER_LOG_LEVELS.map((item) => (
                <SelectItem key={item.id} id={item.id} textValue={item.label}>
                  {item.label}
                </SelectItem>
              ))}
            </Select>
          </DeveloperRow>
          <DeveloperRow
            label="Logs folder"
            description={<DeveloperCode className="block truncate">{DEVELOPER_LOGS_PATH}</DeveloperCode>}
          >
            <Button
              variant="secondary"
              size="small"
              leadingIcon={logsOpened ? RiCheckLine : RiFolderOpenLine}
              onClick={openLogs}
            >
              {logsOpened ? "Opened" : "Open folder"}
            </Button>
            <span aria-live="polite" className="sr-only">
              {logsOpened ? "Logs folder opened" : ""}
            </span>
          </DeveloperRow>
          <DeveloperRow label="Config file" description="Edit it for options this page does not cover.">
            <DeveloperCopyField value={DEVELOPER_CONFIG_PATH} icon={RiFileCodeLine} label="Copy config file path" />
          </DeveloperRow>
        </SettingsCard>
      </div>

      {/* Personal access tokens */}
      <div className="flex w-full flex-col gap-2">
        <DeveloperSectionHeader
          title="Access tokens"
          description="Tokens act as you in the BoardUI API and the local server."
          action={
            tokens.length > 0 ? (
              <Button
                variant="secondary"
                size="small"
                leadingIcon={RiAddLine}
                className="shrink-0"
                onClick={() => openTokenDialog(null)}
              >
                Generate
              </Button>
            ) : null
          }
        />
        {tokens.length > 0 ? (
          <SettingsCard>
            {tokens.map((token) => (
              <DeveloperTokenRow key={token.id} token={token} onAction={onTokenAction(token)} />
            ))}
          </SettingsCard>
        ) : (
          <DeveloperTokensEmpty onGenerate={() => openTokenDialog(null)} />
        )}
      </div>

      {/* Reset */}
      <div className="flex w-full flex-col gap-2">
        <SettingsSectionLabel>Danger zone</SettingsSectionLabel>
        <SettingsCard>
          <DeveloperRow
            label="Reset all settings"
            description="Every desktop app setting goes back to its default."
          >
            <Button variant="danger" size="small" leadingIcon={RiRestartLine} onClick={() => setResetOpen(true)}>
              Reset
            </Button>
          </DeveloperRow>
        </SettingsCard>
      </div>

      <DeveloperTokenModal
        key={tokenDialog.session}
        isOpen={tokenDialog.open}
        onOpenChange={(open) => setTokenDialog((prev) => ({ ...prev, open }))}
        regenerate={tokenDialog.regenerate}
        takenNames={takenNames}
        seed={tokenDialog.session}
        onSave={saveToken}
      />

      <AlertDialog
        isOpen={revokeOpen}
        onOpenChange={setRevokeOpen}
        title={`Revoke the ${localize(revokeTarget?.name ?? "")} token?`}
        description="Anything that uses this token stops working right away. You can't undo this."
        confirmLabel={localize("Revoke token")}
        cancelLabel={localize("Cancel")}
        onConfirm={() => {
          if (!revokeTarget) return;
          setTokens((prev) => prev.filter((token) => token.id !== revokeTarget.id));
        }}
      />

      <AlertDialog
        isOpen={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset all settings?"
        description="Every desktop app setting goes back to its default and the local server stops. Your chats, files and access tokens stay."
        confirmLabel={localize("Reset settings")}
        cancelLabel={localize("Cancel")}
        onConfirm={resetAll}
      />
    </div>
  ));
}
