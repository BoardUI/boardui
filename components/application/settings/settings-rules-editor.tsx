"use client";

import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";

import { useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { FieldError } from "react-aria-components";
import { Input, InputBase, TextField } from "@/components/base/input/input";
import { hintTextClassName } from "@/components/base/input/hint-text";
import { Select, SelectItem } from "@/components/base/select/select";
import { Textarea } from "@/components/base/textarea/textarea";
import {
  RULE_PROJECTS,
  RULE_SCOPES,
  TRIGGER_PATTERN,
  type Rule,
  type RuleDraft,
  type RuleScope,
  type Workflow,
  type WorkflowDraft,
} from "./settings-rules-data";

/**
 * Inline editors for the Rules and Workflows page. Each one takes the place
 * of a row (or of the card's "add" row) inside its `SettingsCard`:
 *
 *   fields   stacked, full width: Input over Textarea.
 *   footer   the field-specific controls on the start, Cancel and the
 *            primary save on the end; it wraps on a phone.
 *
 * Enter in a single-line field submits, ⌘/Ctrl+Enter submits from the
 * textarea, and Escape cancels without closing the settings modal (its own
 * Escape listener sits on the document, so the editor stops the key here).
 */

const SELECT_TRIGGER = "h-8 w-auto gap-1 rounded-lg px-2 py-1.5";

function RulesEditorShell({
  label,
  canSubmit,
  submitLabel,
  onSubmit,
  onCancel,
  footerStart,
  children,
}: {
  label: string;
  canSubmit: boolean;
  submitLabel: string;
  onSubmit: () => void;
  onCancel: () => void;
  footerStart?: ReactNode;
  children: ReactNode;
}) {
  const localize = useTemplateCopy();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (canSubmit) onSubmit();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      onCancel();
    } else if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      if (canSubmit) onSubmit();
    }
  };

  return localize((
    <form
      aria-label={label}
      onSubmit={submit}
      onKeyDown={onKeyDown}
      className="flex w-full flex-col gap-2 border-b border-separator-border py-3 pe-3 last:border-b-0"
    >
      {children}
      <div className="flex w-full flex-wrap items-center gap-2 pt-1">
        {footerStart}
        <div className="ms-auto flex items-center gap-2">
          <Button variant="secondary" size="small" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="small" disabled={!canSubmit}>
            {submitLabel}
          </Button>
        </div>
      </div>
    </form>
  ));
}

/** New rule, or an existing one being edited. */
export function RuleEditor({
  rule,
  onSave,
  onCancel,
}: {
  rule?: Rule;
  onSave: (draft: RuleDraft) => void;
  onCancel: () => void;
}) {
  const localize = useTemplateCopy();
  const [title, setTitle] = useState(rule?.title ?? "");
  const [body, setBody] = useState(rule?.body ?? "");
  const [scope, setScope] = useState<RuleScope>(rule?.scope ?? "always");
  const [project, setProject] = useState(
    rule?.scope === "project" && rule.target ? rule.target : RULE_PROJECTS[0],
  );
  const [pattern, setPattern] = useState(rule?.scope === "file" ? (rule.target ?? "") : "");

  const canSubmit = title.trim() !== "" && body.trim() !== "" && (scope !== "file" || pattern.trim() !== "");

  const save = () =>
    onSave({
      title: title.trim(),
      body: body.trim(),
      scope,
      target: scope === "project" ? project : scope === "file" ? pattern.trim() : undefined,
    });

  return localize((
    <RulesEditorShell
      label={rule ? `Edit ${localize(rule.title)}` : "New rule"}
      canSubmit={canSubmit}
      submitLabel={rule ? "Save rule" : "Add rule"}
      onSubmit={save}
      onCancel={onCancel}
      footerStart={
        <>
          <Select
            aria-label="Scope"
            selectedKey={scope}
            onSelectionChange={(key) => key != null && setScope(key as RuleScope)}
            triggerClassName={SELECT_TRIGGER}
          >
            {RULE_SCOPES.map((option) => (
              <SelectItem key={option.id} id={option.id} textValue={option.label}>
                {option.label}
              </SelectItem>
            ))}
          </Select>
          {scope === "project" && (
            <Select
              aria-label="Project"
              selectedKey={project}
              onSelectionChange={(key) => key != null && setProject(String(key))}
              triggerClassName={SELECT_TRIGGER}
            >
              {RULE_PROJECTS.map((name) => (
                <SelectItem key={name} id={name} textValue={name}>
                  {name}
                </SelectItem>
              ))}
            </Select>
          )}
          {scope === "file" && (
            <Input
              aria-label="File pattern"
              placeholder="*.tsx"
              size="small"
              inputDir="ltr"
              value={pattern}
              onChange={setPattern}
              autoComplete="off"
              spellCheck="false"
              className="w-[132px]"
            />
          )}
        </>
      }
    >
      <Input
        aria-label="Rule name"
        placeholder="Rule name"
        size="small"
        value={title}
        onChange={setTitle}
        autoFocus
        autoComplete="off"
      />
      <Textarea
        aria-label="Instruction"
        placeholder="What should the agent always do?"
        value={body}
        onChange={setBody}
        rows={3}
        autoResize
        maxRows={6}
        maxLength={400}
      />
    </RulesEditorShell>
  ));
}

/** New workflow, or an existing one being edited. One step per line. */
export function WorkflowEditor({
  workflow,
  takenTriggers,
  onSave,
  onCancel,
}: {
  workflow?: Workflow;
  /** Triggers other workflows already answer to. */
  takenTriggers: string[];
  onSave: (draft: WorkflowDraft) => void;
  onCancel: () => void;
}) {
  const localize = useTemplateCopy();
  const [name, setName] = useState(workflow?.name ?? "");
  const [trigger, setTrigger] = useState(workflow?.trigger ?? "");
  const [stepsText, setStepsText] = useState(workflow?.steps.join("\n") ?? "");

  const steps = stepsText
    .split("\n")
    .map((step) => step.trim())
    .filter(Boolean);
  const triggerTaken = takenTriggers.includes(trigger);
  // A dash just typed is the start of the next word, not a mistake yet, so
  // it is not flagged; saving still needs the finished command.
  const triggerMalformed = trigger !== "" && !TRIGGER_PATTERN.test(trigger.replace(/-$/, ""));
  const triggerError = triggerTaken
    ? `/${trigger} is taken.`
    : triggerMalformed
      ? "Letters, numbers and dashes."
      : undefined;
  const canSubmit = name.trim() !== "" && TRIGGER_PATTERN.test(trigger) && !triggerError && steps.length > 0;

  return localize((
    <RulesEditorShell
      label={workflow ? `Edit ${localize(workflow.name)}` : "New workflow"}
      canSubmit={canSubmit}
      submitLabel={workflow ? "Save workflow" : "Add workflow"}
      onSubmit={() => onSave({ name: name.trim(), trigger, steps })}
      onCancel={onCancel}
      footerStart={
        <p aria-live="polite" className="text-body-2-regular text-text-tertiary">
          {steps.length === 0 ? "One step per line" : steps.length === 1 ? "Runs 1 step" : `Runs ${steps.length} steps`}
        </p>
      }
    >
      <div className="flex w-full flex-col gap-2 @md:flex-row @md:items-start">
        <Input
          aria-label="Workflow name"
          placeholder="Workflow name"
          size="small"
          value={name}
          onChange={setName}
          autoFocus
          autoComplete="off"
          className="@md:min-w-0 @md:flex-1"
        />
        <TextField
          aria-label="Slash command"
          size="small"
          value={trigger}
          onChange={(value) => setTrigger(value.toLowerCase().replace(/\s+/g, "-"))}
          isInvalid={!!triggerError}
          autoComplete="off"
          spellCheck="false"
          className="@md:w-[200px] @md:shrink-0"
        >
          {/* The command reads left to right in every language, so the slash
              stays before it in an RTL form too; the error keeps the page's
              direction. */}
          <div dir="ltr" className="w-full">
            <InputBase
              dir="ltr"
              placeholder="command"
              className="pr-0 pl-1 text-left"
              leadingAddon={
                // -me-1 cancels the input's own start padding, so the slash and
                // the command read as one word.
                <span className="-me-1 shrink-0 ps-1 text-body-regular text-text-tertiary">/</span>
              }
            />
          </div>
          <FieldError className={hintTextClassName(true)}>{triggerError}</FieldError>
        </TextField>
      </div>
      <Textarea
        aria-label="Steps"
        placeholder={"Read the diff against main\nRun the tests\nSummarize what changed"}
        value={stepsText}
        onChange={setStepsText}
        rows={4}
        autoResize
        maxRows={8}
      />
    </RulesEditorShell>
  ));
}
