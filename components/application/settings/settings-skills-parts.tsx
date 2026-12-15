"use client";

import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";

import {
  useState,
  type ComponentType,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import {
  RiAddLine,
  RiDeleteBinLine,
  RiEditLine,
  RiFileCopyLine,
  RiMoreFill,
} from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import {
  Dropdown,
  DropdownGroup,
  DropdownItem,
  DropdownPopover,
  DropdownTrigger,
} from "@/components/base/dropdown/dropdown";
import { Input } from "@/components/base/input/input";
import { Switch } from "@/components/base/switch/switch";
import { Textarea } from "@/components/base/textarea/textarea";
import { cx } from "@/utils/cx";
import { SKILL_SOURCES, type Skill, type SkillDraft } from "./settings-skills-data";

/**
 * Rows, the inline form and the empty state for the settings modal's Skills
 * page. Same recipes as the Tools page: list rows inside `SettingsCard`, a
 * bare "…" menu, the whole-row "add" button with its grey plus tile, and the
 * centered empty block on the grey surface.
 */

type IconComponent = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

export type SkillAction = "edit" | "duplicate" | "delete";

type SkillsMenuItem = { id: SkillAction; label: string; icon: IconComponent; destructive?: boolean };

const PERSONAL_MENU: SkillsMenuItem[] = [
  { id: "edit", label: "Edit", icon: RiEditLine },
  { id: "duplicate", label: "Duplicate", icon: RiFileCopyLine },
  { id: "delete", label: "Delete", icon: RiDeleteBinLine, destructive: true },
];

/** Built-in and team skills are read-only here: copy one to change it. */
const SHARED_MENU: SkillsMenuItem[] = [
  { id: "duplicate", label: "Make a personal copy", icon: RiFileCopyLine },
];

function SkillsRowMenu({
  label,
  items,
  onAction,
}: {
  label: string;
  items: SkillsMenuItem[];
  onAction: (id: SkillAction) => void;
}) {
  const localize = useTemplateCopy();
  const [isOpen, setIsOpen] = useState(false);
  return localize((
    <Dropdown isOpen={isOpen} onOpenChange={setIsOpen}>
      <DropdownTrigger
        aria-label={label}
        className={cx(
          "flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md",
          "text-foreground-icon-secondary outline-none transition-colors duration-150 ease",
          "hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring",
          isOpen && "bg-background-secondary-hover",
        )}
      >
        <RiMoreFill className="size-4 shrink-0" aria-hidden />
      </DropdownTrigger>
      <DropdownPopover aria-label={label} placement="bottom end" variant="compact" className="w-[210px]">
        <DropdownGroup>
          {items.map(({ id, label: itemLabel, icon: Icon, destructive }) => (
            <DropdownItem
              key={id}
              onSelect={() => {
                setIsOpen(false);
                onAction(id);
              }}
            >
              <Icon
                className={cx(
                  "size-[18px] shrink-0",
                  destructive ? "text-foreground-icon-error" : "text-foreground-icon-secondary",
                )}
                aria-hidden
              />
              <span
                className={cx(
                  "truncate text-body-medium whitespace-nowrap",
                  destructive ? "text-text-destructive" : "text-text-primary",
                )}
              >
                {itemLabel}
              </span>
            </DropdownItem>
          ))}
        </DropdownGroup>
      </DropdownPopover>
    </Dropdown>
  ));
}

/** One skill: name, source chip, one-line description, a switch and its menu. */
export function SkillRow({
  skill,
  onToggle,
  onAction,
}: {
  skill: Skill;
  onToggle: (enabled: boolean) => void;
  onAction: (action: SkillAction) => void;
}) {
  const localize = useTemplateCopy();
  const source = SKILL_SOURCES.find((s) => s.id === skill.source) ?? SKILL_SOURCES[0];
  return localize((
    <div className="flex w-full items-center gap-3 border-b border-separator-border py-2.5 pe-2.5 last:border-b-0">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {/* Name over source on a narrow page, so every row keeps the same
            rhythm; side by side once there is room. */}
        <div className="flex min-w-0 flex-col items-start gap-1 @md:flex-row @md:flex-wrap @md:items-center @md:gap-x-2">
          <p
            className={cx(
              "min-w-0 text-body-medium [overflow-wrap:anywhere] transition-colors duration-150 ease @md:truncate",
              skill.enabled ? "text-text-primary" : "text-text-secondary",
            )}
          >
            {skill.name}
          </p>
          <Chip variant="caption" color={source.color} className="py-0.5">
            {source.label}
          </Chip>
        </div>
        <p className="line-clamp-2 text-body-2-regular text-text-secondary @md:line-clamp-1">{skill.description}</p>
      </div>
      <Switch aria-label={skill.name} isSelected={skill.enabled} onChange={onToggle} />
      <SkillsRowMenu
        label={`Actions for ${localize(skill.name)}`}
        items={skill.source === "personal" ? PERSONAL_MENU : SHARED_MENU}
        onAction={onAction}
      />
    </div>
  ));
}

/** Whole-row "add" button closing the card: grey plus tile, title, one line. */
export function SkillsAddRow({ onPress, ref }: { onPress: () => void; ref?: Ref<HTMLButtonElement> }) {
  const localize = useTemplateCopy();
  return localize((
    <button
      ref={ref}
      type="button"
      onClick={onPress}
      className={cx(
        "group flex w-full cursor-pointer items-center gap-2.5 rounded-lg py-2.5 pe-2.5 text-start",
        "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus-ring",
      )}
    >
      <span
        className={cx(
          "flex size-8 shrink-0 items-center justify-center rounded-lg bg-background-tertiary-default",
          "transition-colors duration-150 ease group-hover:bg-background-tertiary-hover",
        )}
      >
        <RiAddLine className="size-5 shrink-0 text-foreground-icon-secondary" aria-hidden />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-body-medium text-text-primary">Create skill</span>
        <span className="line-clamp-2 text-body-2-regular text-text-secondary @md:line-clamp-1">
          Teach the agent a task once, then reuse it in any chat.
        </span>
      </span>
    </button>
  ));
}

/**
 * Inline form for a new personal skill, or for editing one. Escape cancels
 * without closing the settings modal; ⌘/Ctrl+Enter saves from anywhere in it.
 */
export function SkillForm({
  skill,
  initialName = "",
  takenNames,
  onSave,
  onCancel,
}: {
  skill?: Skill;
  /** Prefills the name, e.g. with the search that found nothing. */
  initialName?: string;
  /** Lowercased names of every other skill. */
  takenNames: string[];
  onSave: (draft: SkillDraft) => void;
  onCancel: () => void;
}) {
  const localize = useTemplateCopy();
  const [name, setName] = useState(skill?.name ?? initialName);
  const [description, setDescription] = useState(skill?.description ?? "");
  const [instructions, setInstructions] = useState(skill?.instructions ?? "");

  const nameTaken = takenNames.includes(name.trim().toLowerCase());
  const canSubmit = name.trim() !== "" && !nameTaken && description.trim() !== "" && instructions.trim() !== "";

  const save = () => {
    if (!canSubmit) return;
    onSave({ name: name.trim(), description: description.trim(), instructions: instructions.trim() });
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    save();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      onCancel();
    } else if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      save();
    }
  };

  return localize((
    <form
      aria-label={skill ? `Edit ${localize(skill.name)}` : "New skill"}
      onSubmit={onSubmit}
      onKeyDown={onKeyDown}
      className="flex w-full flex-col gap-2 border-b border-separator-border py-3 pe-3 last:border-b-0"
    >
      <div className="flex w-full flex-col gap-2 @md:flex-row @md:items-start">
        <Input
          aria-label="Skill name"
          placeholder="Skill name"
          size="small"
          value={name}
          onChange={setName}
          isInvalid={nameTaken}
          errorMessage={nameTaken ? localize("This name is taken.") : undefined}
          autoFocus
          autoComplete="off"
          className="@md:w-[200px] @md:shrink-0"
        />
        <Input
          aria-label="When to use it"
          placeholder="When should the agent use it?"
          size="small"
          value={description}
          onChange={setDescription}
          autoComplete="off"
          className="@md:min-w-0 @md:flex-1"
        />
      </div>
      <Textarea
        aria-label="Instructions"
        placeholder="Write the steps, rules and examples the agent should follow."
        value={instructions}
        onChange={setInstructions}
        rows={4}
        autoResize
        maxRows={10}
      />
      <div className="flex w-full flex-wrap items-center gap-2 pt-1">
        <p className="text-body-2-regular text-text-tertiary">
          {skill ? "Changes apply to new chats." : "Saved to your personal skills."}
        </p>
        <div className="ms-auto flex items-center gap-2">
          <Button variant="secondary" size="small" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="small" disabled={!canSubmit}>
            {skill ? "Save skill" : "Create skill"}
          </Button>
        </div>
      </div>
    </form>
  ));
}

/** Centered block on the grey surface for a list with nothing to show. */
export function SkillsEmptyState({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  const localize = useTemplateCopy();
  return localize((
    <div className="flex w-full flex-col items-center gap-3 rounded-2xl bg-background-secondary-default px-6 py-8">
      <div className="flex flex-col items-center gap-1 text-center">
        <p className="max-w-full text-body-medium text-text-primary [overflow-wrap:anywhere]">{title}</p>
        <p className="max-w-[360px] text-body-2-regular text-text-secondary">{description}</p>
      </div>
      {children && <div className="flex flex-wrap items-center justify-center gap-2">{children}</div>}
    </div>
  ));
}
