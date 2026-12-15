"use client";

import { useEffect, useId, useRef, useState } from "react";
import { RiKey2Line, RiMailLine } from "@remixicon/react";
import { useSettingsModal } from "./settings-modal-context";
import { SettingsCard, SettingsRow, SettingsSectionLabel } from "./settings-rows";
import { Input } from "@/components/base/input/input";
import { AlertDialog } from "@/components/base/modal/modal";
import { Select, SelectItem } from "@/components/base/select/select";
import { Switch } from "@/components/base/switch/switch";
import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";
import {
  GIT_AUTHOR,
  GIT_BRANCH_EXAMPLE,
  GIT_BRANCH_PREFIX,
  GIT_PROVIDERS,
  GIT_PULL_REQUEST_MODES,
  GIT_SIGNING_KEYS,
  type GitProvider,
  type GitProviderId,
  type GitPullRequestMode,
} from "./settings-git-data";
import {
  GitCode,
  GitProviderRow,
  GitReveal,
  GitRow,
  GitSectionHeader,
  gitBranchPrefixError,
  gitEmailError,
  gitNameError,
  useGitField,
  type GitConnection,
} from "./settings-git-parts";

/**
 * The settings modal's "Git" page. Renders under the modal's title row and
 * scroll region, on the modal's 24px section rhythm.
 *
 *   Providers      GitHub connected as acme-dev (Disconnect asks first);
 *                  GitLab and Bitbucket connect after a short wait.
 *   Commit author  name and email, saved on blur like Profile, with errors.
 *   Commits        branch prefix with a live example, auto-commit, the
 *                  co-author trailer, and signing (with its key, while on).
 *   Pull requests  draft or ready for review; needs a connected provider.
 *
 * Text fields raise the modal's "Saved" toast when a valid change lands.
 * The root is an `@container`, so wide controls stack under their label on
 * a phone.
 */

const SELECT_TRIGGER = "h-8 w-auto gap-1 rounded-lg px-2 py-1.5";

/** Inputs share the 202px settings field width, the full row once stacked. */
const FIELD = "w-full @md:w-[202px]";

const CONNECT_MS = 1200;

/** Keeps a path in its own order inside a right-to-left sentence. */
const ltr = (value: string) => `\u2066${value}\u2069`;

/** Where the signing keys come from, as a path (never translated). */
const SSH_FOLDER = "~/.ssh";

export function SettingsGit() {
  const localize = useTemplateCopy();
  const { showSaved } = useSettingsModal();
  const ids = useId();

  const [connections, setConnections] = useState<Record<GitProviderId, GitConnection>>(() =>
    Object.fromEntries(
      GIT_PROVIDERS.map((provider) => [provider.id, provider.connected ? "connected" : "disconnected"]),
    ) as Record<GitProviderId, GitConnection>,
  );
  const [disconnectOpen, setDisconnectOpen] = useState(false);
  const [disconnectTarget, setDisconnectTarget] = useState<GitProvider | null>(null);
  const connectTimers = useRef(new Map<GitProviderId, ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const timers = connectTimers.current;
    return () => timers.forEach((timer) => clearTimeout(timer));
  }, []);

  const name = useGitField(GIT_AUTHOR.name, gitNameError, showSaved);
  const email = useGitField(GIT_AUTHOR.email, gitEmailError, showSaved);
  const prefix = useGitField(GIT_BRANCH_PREFIX, gitBranchPrefixError, showSaved);

  const [autoCommit, setAutoCommit] = useState(true);
  const [coAuthor, setCoAuthor] = useState(true);
  const [signCommits, setSignCommits] = useState(false);
  const [signingKey, setSigningKey] = useState(GIT_SIGNING_KEYS[0].id);
  const [pullRequests, setPullRequests] = useState<GitPullRequestMode>("draft");

  const connect = (id: GitProviderId) => {
    setConnections((prev) => ({ ...prev, [id]: "connecting" }));
    const timer = setTimeout(() => {
      connectTimers.current.delete(id);
      setConnections((prev) => ({ ...prev, [id]: "connected" }));
    }, CONNECT_MS);
    connectTimers.current.set(id, timer);
  };

  const anyConnected = Object.values(connections).some((state) => state === "connected");
  const pullRequestMode =
    GIT_PULL_REQUEST_MODES.find((mode) => mode.id === pullRequests) ?? GIT_PULL_REQUEST_MODES[0];

  const prefixExample = `${prefix.value.trim()}${GIT_BRANCH_EXAMPLE}`;

  return localize((
    <div className="@container flex w-full flex-col gap-6">
      {/* Providers */}
      <div className="flex w-full flex-col gap-2">
        <GitSectionHeader
          title="Providers"
          description="Where the agent pushes branches and opens pull requests."
        />
        <SettingsCard>
          {GIT_PROVIDERS.map((provider) => (
            <GitProviderRow
              key={provider.id}
              provider={provider}
              connection={connections[provider.id]}
              onConnect={() => connect(provider.id)}
              onDisconnect={() => {
                setDisconnectTarget(provider);
                setDisconnectOpen(true);
              }}
            />
          ))}
        </SettingsCard>
      </div>

      {/* Commit author */}
      <div className="flex w-full flex-col gap-2">
        <SettingsSectionLabel>Commit author</SettingsSectionLabel>
        <SettingsCard>
          <GitRow
            label="Name"
            description={name.error ?? "Shown on every commit the agent makes."}
            descriptionId={`${ids}-name`}
            tone={name.error ? "error" : "default"}
          >
            <Input
              aria-label="Author name"
              aria-describedby={`${ids}-name`}
              size="small"
              autoComplete="name"
              className={FIELD}
              {...name.inputProps}
            />
          </GitRow>
          <GitRow
            label="Email"
            description={email.error ?? "Use the address on your provider account so commits link to you."}
            descriptionId={`${ids}-email`}
            tone={email.error ? "error" : "default"}
          >
            <Input
              aria-label="Author email"
              aria-describedby={`${ids}-email`}
              type="email"
              size="small"
              autoComplete="email"
              leadingIcon={RiMailLine}
              className={FIELD}
              {...email.inputProps}
            />
          </GitRow>
        </SettingsCard>
      </div>

      {/* Commits */}
      <div className="flex w-full flex-col gap-2">
        <SettingsSectionLabel>Commits</SettingsSectionLabel>
        <SettingsCard>
          <GitRow
            label="Branch prefix"
            description={
              prefix.error ?? (
                <span className="flex flex-wrap items-center gap-1">
                  <span>New branches look like</span>
                  <GitCode>{prefixExample}</GitCode>
                </span>
              )
            }
            descriptionId={`${ids}-prefix`}
            tone={prefix.error ? "error" : "default"}
          >
            <Input
              aria-label="Branch prefix"
              aria-describedby={`${ids}-prefix`}
              size="small"
              placeholder="No prefix"
              inputDir="ltr"
              spellCheck="false"
              autoCorrect="off"
              className={FIELD}
              {...prefix.inputProps}
            />
          </GitRow>
          <SettingsRow label="Commit automatically" description="Commit each finished task to its own branch.">
            <Switch aria-label="Commit automatically" isSelected={autoCommit} onChange={setAutoCommit} />
          </SettingsRow>
          <SettingsRow
            label="Co-author trailer"
            description={
              // Non-breaking hyphens (U+2011): the trailer's name never splits
              // across lines on a phone, and the sentence stays one string.
              coAuthor ? "Credits the agent in a Co‑authored‑by line." : "Commits name only you as the author."
            }
          >
            <Switch aria-label="Co-author trailer" isSelected={coAuthor} onChange={setCoAuthor} />
          </SettingsRow>
          <GitRow
            label="Sign commits"
            description="Sign with your SSH key so commits show as verified."
            stack={false}
            divider={false}
          >
            <Switch aria-label="Sign commits" isSelected={signCommits} onChange={setSignCommits} />
          </GitRow>
          <GitReveal open={signCommits}>
            <GitRow label="Signing key" description={`Found in ${ltr(SSH_FOLDER)} on this computer.`}>
              <Select
                aria-label="Signing key"
                selectedKey={signingKey}
                onSelectionChange={(key) => key != null && setSigningKey(String(key))}
                triggerClassName={SELECT_TRIGGER}
                renderValue={({ selectedText }) => (
                  <span className="flex min-w-0 items-center gap-1">
                    <RiKey2Line className="size-4 shrink-0 text-foreground-icon-secondary" aria-hidden />
                    <span dir="ltr" className="truncate">
                      {selectedText}
                    </span>
                  </span>
                )}
              >
                {GIT_SIGNING_KEYS.map((key) => (
                  <SelectItem key={key.id} id={key.id} textValue={key.label}>
                    {key.label}
                  </SelectItem>
                ))}
              </Select>
            </GitRow>
          </GitReveal>
        </SettingsCard>
      </div>

      {/* Pull requests */}
      <div className="flex w-full flex-col gap-2">
        <SettingsSectionLabel>Pull requests</SettingsSectionLabel>
        <SettingsCard>
          <GitRow
            label="Open pull requests as"
            description={anyConnected ? pullRequestMode.description : "Connect a provider above to open pull requests."}
          >
            <Select
              aria-label="Open pull requests as"
              selectedKey={pullRequests}
              onSelectionChange={(key) => key != null && setPullRequests(key as GitPullRequestMode)}
              isDisabled={!anyConnected}
              triggerClassName={SELECT_TRIGGER}
            >
              {GIT_PULL_REQUEST_MODES.map((mode) => (
                <SelectItem key={mode.id} id={mode.id} textValue={mode.label}>
                  {mode.label}
                </SelectItem>
              ))}
            </Select>
          </GitRow>
        </SettingsCard>
      </div>

      <AlertDialog
        isOpen={disconnectOpen}
        onOpenChange={setDisconnectOpen}
        title={`Disconnect your ${localize(disconnectTarget?.name ?? "")} account?`}
        description={`The agent stops pushing branches and opening pull requests for ${
          disconnectTarget?.account ?? ""
        }. Work already pushed stays where it is.`}
        confirmLabel={localize("Disconnect")}
        cancelLabel={localize("Cancel")}
        onConfirm={() => {
          if (!disconnectTarget) return;
          setConnections((prev) => ({ ...prev, [disconnectTarget.id]: "disconnected" }));
        }}
      />
    </div>
  ));
}
