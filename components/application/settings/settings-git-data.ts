import type { ComponentType } from "react";
import { RiGithubFill } from "@remixicon/react";
import type { SocialProvider } from "@/components/base/social-button/social-providers";

/**
 * Fixed data for the settings modal's Git page: the hosting providers the
 * agent can push to, and the commit and pull request defaults.
 */

type IconComponent = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

/**
 * A full-colour mark from the free social-button item, or a Remix glyph in
 * the icon colour (GitHub's mark is near-black, so a glyph keeps it visible
 * in dark mode).
 */
export type GitProviderLogo = { brand: SocialProvider } | { icon: IconComponent };

export type GitProviderId = "github" | "gitlab" | "bitbucket";

export interface GitProvider {
  id: GitProviderId;
  name: string;
  logo: GitProviderLogo;
  /** What the agent does there, shown while not connected. */
  pitch: string;
  /** The account the connection uses once connected. */
  account: string;
  repositories: number;
  /** Connected when the page opens. */
  connected: boolean;
}

export const GIT_PROVIDERS: GitProvider[] = [
  {
    id: "github",
    name: "GitHub",
    logo: { icon: RiGithubFill },
    pitch: "Push branches and open pull requests on GitHub.",
    account: "acme-dev",
    repositories: 12,
    connected: true,
  },
  {
    id: "gitlab",
    name: "GitLab",
    logo: { brand: "gitlab" },
    pitch: "Push branches and open merge requests on GitLab.",
    account: "acme-dev",
    repositories: 4,
    connected: false,
  },
  {
    id: "bitbucket",
    name: "Bitbucket",
    logo: { brand: "bitbucket" },
    pitch: "Push branches and open pull requests on Bitbucket.",
    account: "acme-dev",
    repositories: 2,
    connected: false,
  },
];

export const GIT_AUTHOR = { name: "Mertcan", email: "mertcan@acme.com" };

export const GIT_BRANCH_PREFIX = "agent/";

/** The branch name the prefix preview is built on. */
export const GIT_BRANCH_EXAMPLE = "fix-sign-in-redirect";

/** SSH keys found in ~/.ssh on this computer; the first signs by default. */
export const GIT_SIGNING_KEYS: { id: string; label: string }[] = [
  { id: "ed25519", label: "id_ed25519.pub" },
  { id: "rsa", label: "id_rsa.pub" },
];

export type GitPullRequestMode = "draft" | "ready";

export const GIT_PULL_REQUEST_MODES: { id: GitPullRequestMode; label: string; description: string }[] = [
  { id: "draft", label: "Draft", description: "Reviewers hear about it once you mark it ready." },
  { id: "ready", label: "Ready for review", description: "Reviewers are asked as soon as it opens." },
];
