"use client";

import { useRef, useState } from "react";
import { useSettingsModal } from "./settings-modal-context";
import { SettingsCard, SettingsRow, SettingsSectionLabel } from "./settings-rows";
import { Button } from "@/components/base/buttons/button";
import { AlertDialog } from "@/components/base/modal/modal";
import { SearchField } from "@/components/base/search-field/search-field";
import { Switch } from "@/components/base/switch/switch";
import { PillTab, PillTabList } from "@/components/base/tabs/pill-tab";
import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";
import { SKILL_FILTERS, SKILLS, type Skill, type SkillDraft, type SkillFilter } from "./settings-skills-data";
import { SkillForm, SkillRow, SkillsAddRow, SkillsEmptyState, type SkillAction } from "./settings-skills-parts";

/**
 * The settings modal's "Skills" page. Renders under the modal's title row
 * and scroll region, on the modal's 24px rhythm.
 *
 *   Behavior  load skills automatically, and offer to save repeated asks.
 *   Library   source pills (All, Built-in, Personal, Team) and a search
 *             over names and descriptions, then the skills: name, source
 *             chip, one line, a switch and a menu. Personal skills can be
 *             edited, duplicated and deleted (deleting asks first); built-in
 *             and team skills can be copied into a personal one.
 *             "Create skill" swaps the closing row for an inline form.
 *
 * A search that finds nothing shows an empty state that offers to clear it
 * or to create a skill under that name. The root is an `@container`, so the
 * toolbar and the form fields sit side by side only when there is room.
 */

type Editing = { id: string | null; initialName?: string } | null;

export function SettingsSkills() {
  const localize = useTemplateCopy();
  const { showSaved } = useSettingsModal();
  const [autoLoad, setAutoLoad] = useState(true);
  const [suggest, setSuggest] = useState(false);
  const [skills, setSkills] = useState<Skill[]>(SKILLS);
  const [filter, setFilter] = useState<SkillFilter>("all");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Editing>(null);
  // The dialog keeps its last target through the exit transition.
  const [deleteTarget, setDeleteTarget] = useState<Skill | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const nextId = useRef(0);
  const addRowRef = useRef<HTMLButtonElement>(null);

  const search = query.trim().toLowerCase();
  const matches = (skill: Skill) =>
    (filter === "all" || skill.source === filter) &&
    (search === "" ||
      skill.name.toLowerCase().includes(search) ||
      skill.description.toLowerCase().includes(search));
  const visible = skills.filter(matches);
  const enabledCount = skills.filter((skill) => skill.enabled).length;
  const creating = editing?.id === null;

  const takenNames = (exceptId?: string) =>
    skills.filter((skill) => skill.id !== exceptId).map((skill) => skill.name.toLowerCase());

  const uniqueName = (base: string) => {
    const taken = new Set(takenNames());
    // Stored as the copy's name, so it is written in the reader's language once.
    const shown = localize(base);
    let name = localize(`Copy of ${shown}`);
    for (let n = 2; taken.has(name.toLowerCase()); n++) name = localize(`Copy ${n} of ${shown}`);
    return name;
  };

  const closeForm = (focusAddRow: boolean) => {
    setEditing(null);
    if (focusAddRow) requestAnimationFrame(() => addRowRef.current?.focus());
  };

  const save = (draft: SkillDraft) => {
    if (editing?.id) {
      const id = editing.id;
      setSkills((list) => list.map((skill) => (skill.id === id ? { ...skill, ...draft } : skill)));
      closeForm(false);
    } else {
      const created: Skill = { id: `skill-new-${++nextId.current}`, source: "personal", enabled: true, ...draft };
      setSkills((list) => [created, ...list]);
      // Keep the new skill in view: drop a filter or search that would hide it.
      if (!(filter === "all" || filter === "personal")) setFilter("all");
      const term = query.trim().toLowerCase();
      if (term && !created.name.toLowerCase().includes(term) && !created.description.toLowerCase().includes(term)) {
        setQuery("");
      }
      closeForm(true);
    }
    showSaved();
  };

  const act = (skill: Skill, action: SkillAction) => {
    if (action === "edit") {
      setEditing({ id: skill.id });
    } else if (action === "duplicate") {
      const copy: Skill = {
        ...skill,
        id: `skill-new-${++nextId.current}`,
        name: uniqueName(skill.name),
        source: "personal",
      };
      setSkills((list) => {
        const index = list.findIndex((s) => s.id === skill.id);
        return [...list.slice(0, index + 1), copy, ...list.slice(index + 1)];
      });
      if (!(filter === "all" || filter === "personal")) setFilter("all");
      showSaved();
    } else {
      setDeleteTarget(skill);
      setDeleteOpen(true);
    }
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setSkills((list) => list.filter((skill) => skill.id !== deleteTarget.id));
    showSaved();
  };

  return localize((
    <div className="@container flex w-full flex-col gap-6">
      {/* Behavior */}
      <SettingsCard>
        <SettingsRow
          label="Use skills automatically"
          description="Load a skill when your request matches what it is for."
        >
          <Switch aria-label="Use skills automatically" isSelected={autoLoad} onChange={setAutoLoad} />
        </SettingsRow>
        <SettingsRow
          label="Suggest new skills"
          description="Offer to save a request you repeat as a personal skill."
        >
          <Switch aria-label="Suggest new skills" isSelected={suggest} onChange={setSuggest} />
        </SettingsRow>
      </SettingsCard>

      {/* Library */}
      <div className="flex w-full flex-col gap-2">
        <div className="flex w-full flex-col gap-0.5">
          <SettingsSectionLabel>Library</SettingsSectionLabel>
          <p className="w-full px-3 text-body-2-regular text-text-tertiary">
            {`${enabledCount} of ${skills.length} skills on. Skills that are off never load.`}
          </p>
        </div>

        <div className="flex w-full flex-col gap-2 pt-1 @md:flex-row @md:items-center @md:justify-between @md:gap-3">
          <PillTabList
            aria-label="Skill source"
            className="-mx-1 flex w-[calc(100%+8px)] min-w-0 overflow-x-auto px-1 [scrollbar-width:none] @md:w-auto [&::-webkit-scrollbar]:hidden"
          >
            {SKILL_FILTERS.map((option) => (
              <PillTab
                key={option.id}
                variant="gray"
                isSelected={option.id === filter}
                onSelect={() => setFilter(option.id)}
              >
                {option.label}
              </PillTab>
            ))}
          </PillTabList>
          <SearchField
            aria-label="Search skills"
            placeholder="Search skills"
            size="small"
            value={query}
            onChange={setQuery}
            className="@md:w-[200px] @md:shrink-0"
          />
        </div>

        {visible.length === 0 && !creating ? (
          search !== "" ? (
            <SkillsEmptyState
              title={`No skills match “${query.trim()}”`}
              description={
                filter === "all"
                  ? "Try another word, or create a skill for it."
                  : "Nothing in this group matches. Try All, or create a skill for it."
              }
            >
              <Button variant="secondary" size="small" onClick={() => setQuery("")}>
                Clear search
              </Button>
              <Button
                variant="secondary"
                size="small"
                onClick={() => setEditing({ id: null, initialName: query.trim() })}
              >
                Create skill
              </Button>
            </SkillsEmptyState>
          ) : (
            <SkillsEmptyState
              title={filter === "personal" ? "No personal skills yet" : "No skills here yet"}
              description={
                filter === "personal"
                  ? "Save a task you repeat, like release notes or a weekly report, and reuse it in any chat."
                  : "Skills shared with you show up here."
              }
            >
              <Button variant="secondary" size="small" onClick={() => setEditing({ id: null })}>
                Create skill
              </Button>
            </SkillsEmptyState>
          )
        ) : (
          <SettingsCard>
            {visible.map((skill) =>
              editing?.id === skill.id ? (
                <SkillForm
                  key={skill.id}
                  skill={skill}
                  takenNames={takenNames(skill.id)}
                  onSave={save}
                  onCancel={() => closeForm(false)}
                />
              ) : (
                <SkillRow
                  key={skill.id}
                  skill={skill}
                  onToggle={(enabled) =>
                    setSkills((list) => list.map((s) => (s.id === skill.id ? { ...s, enabled } : s)))
                  }
                  onAction={(action) => act(skill, action)}
                />
              ),
            )}
            {creating ? (
              <SkillForm
                initialName={editing?.initialName}
                takenNames={takenNames()}
                onSave={save}
                onCancel={() => closeForm(true)}
              />
            ) : (
              <SkillsAddRow ref={addRowRef} onPress={() => setEditing({ id: null })} />
            )}
          </SettingsCard>
        )}
      </div>

      <AlertDialog
        isOpen={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this skill?"
        description={`“${localize(deleteTarget?.name ?? "")}” leaves your library and stops loading in chats. This can't be undone.`}
        confirmLabel={localize("Delete skill")}
        cancelLabel={localize("Cancel")}
        onConfirm={confirmDelete}
      />
    </div>
  ));
}
