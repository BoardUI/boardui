"use client";

import { useRef, useState } from "react";
import { useSettingsModal } from "./settings-modal-context";
import { SettingsCard, SettingsRow } from "./settings-rows";
import { AlertDialog } from "@/components/base/modal/modal";
import { Switch } from "@/components/base/switch/switch";
import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";
import {
  RULES,
  WORKFLOWS,
  type Rule,
  type RuleDraft,
  type Workflow,
  type WorkflowDraft,
} from "./settings-rules-data";
import { RuleEditor, WorkflowEditor } from "./settings-rules-editor";
import { RuleRow, RulesAddRow, RulesSectionHeader, WorkflowRow } from "./settings-rules-parts";

/**
 * The settings modal's "Rules and Workflows" page. Renders under the modal's
 * title row and scroll region, on the modal's 24px rhythm.
 *
 *   Sources    two switches: follow the project's own rule files, and list
 *              the rules a reply followed.
 *   Rules      always-on instructions with a scope chip (Always, Project, or
 *              File type with its pattern), a switch and an Edit / Delete
 *              menu. "Add rule" swaps the closing row for an inline editor.
 *   Workflows  saved multi-step runs started with a slash command, with
 *              their last run, an expandable step list, a switch and an
 *              Edit / Duplicate / Delete menu. A new one starts as a copy.
 *
 * One editor is open at a time. Deleting asks first; saving or deleting
 * raises the modal's "Saved" toast. The root is an `@container`, so the
 * editors lay their fields side by side only when there is room.
 */

type Editing =
  | { kind: "rule"; id: string | null }
  | { kind: "workflow"; id: string }
  | null;

type DeleteTarget = { kind: "rule" | "workflow"; id: string; name: string; trigger?: string };

/** Keeps a slash command in its own order inside a right-to-left sentence. */
const ltr = (value: string) => `\u2066${value}\u2069`;

export function SettingsRules() {
  const localize = useTemplateCopy();
  const { showSaved } = useSettingsModal();
  const [ruleFiles, setRuleFiles] = useState(true);
  const [showApplied, setShowApplied] = useState(false);
  const [rules, setRules] = useState<Rule[]>(RULES);
  const [workflows, setWorkflows] = useState<Workflow[]>(WORKFLOWS);
  const [editing, setEditing] = useState<Editing>(null);
  // The dialog keeps its last target through the exit transition.
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const nextId = useRef(0);
  const addRuleRef = useRef<HTMLButtonElement>(null);

  const newId = (prefix: string) => `${prefix}-new-${++nextId.current}`;

  /** Closes the editor; a cancelled "Add rule" hands focus back to its row. */
  const closeEditor = () => {
    const wasNewRule = editing?.kind === "rule" && editing.id === null;
    setEditing(null);
    if (wasNewRule) requestAnimationFrame(() => addRuleRef.current?.focus());
  };

  /* --------------------------------------------------------------- rules */

  const saveRule = (draft: RuleDraft) => {
    const id = editing?.kind === "rule" ? editing.id : null;
    if (id) {
      setRules((list) => list.map((rule) => (rule.id === id ? { ...rule, ...draft } : rule)));
    } else {
      setRules((list) => [...list, { id: newId("rule"), enabled: true, ...draft }]);
    }
    closeEditor();
    showSaved();
  };

  const ruleAction = (rule: Rule, action: "edit" | "delete") => {
    if (action === "edit") setEditing({ kind: "rule", id: rule.id });
    else {
      setDeleteTarget({ kind: "rule", id: rule.id, name: rule.title });
      setDeleteOpen(true);
    }
  };

  /* ----------------------------------------------------------- workflows */

  const saveWorkflow = (draft: WorkflowDraft) => {
    if (editing?.kind !== "workflow") return;
    const { id } = editing;
    setWorkflows((list) => list.map((flow) => (flow.id === id ? { ...flow, ...draft } : flow)));
    closeEditor();
    showSaved();
  };

  const workflowAction = (flow: Workflow, action: "edit" | "duplicate" | "delete") => {
    if (action === "edit") {
      setEditing({ kind: "workflow", id: flow.id });
    } else if (action === "duplicate") {
      const taken = new Set(workflows.map((w) => w.trigger));
      let trigger = `${flow.trigger}-copy`;
      for (let n = 2; taken.has(trigger); n++) trigger = `${flow.trigger}-copy-${n}`;
      const copy: Workflow = {
        ...flow,
        id: newId("workflow"),
        // Stored as the copy's name, so it is written in the reader's language once.
        name: localize(`Copy of ${localize(flow.name)}`),
        trigger,
        lastRun: "Never run",
      };
      setWorkflows((list) => {
        const index = list.findIndex((w) => w.id === flow.id);
        return [...list.slice(0, index + 1), copy, ...list.slice(index + 1)];
      });
      showSaved();
    } else {
      setDeleteTarget({ kind: "workflow", id: flow.id, name: flow.name, trigger: flow.trigger });
      setDeleteOpen(true);
    }
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.kind === "rule") {
      setRules((list) => list.filter((rule) => rule.id !== deleteTarget.id));
    } else {
      setWorkflows((list) => list.filter((flow) => flow.id !== deleteTarget.id));
    }
    if (editing?.id === deleteTarget.id) setEditing(null);
    showSaved();
  };

  const editingRule = editing?.kind === "rule" ? editing.id : undefined;
  const editingWorkflow = editing?.kind === "workflow" ? editing.id : undefined;
  const enabledRules = rules.filter((rule) => rule.enabled).length;

  return localize((
    <div className="@container flex w-full flex-col gap-6">
      {/* Sources */}
      <SettingsCard>
        <SettingsRow
          label="Project rule files"
          description="Also follow AGENTS.md and other rule files in the open project."
        >
          <Switch aria-label="Project rule files" isSelected={ruleFiles} onChange={setRuleFiles} />
        </SettingsRow>
        <SettingsRow label="Show applied rules" description="List the rules a reply followed under each message.">
          <Switch aria-label="Show applied rules" isSelected={showApplied} onChange={setShowApplied} />
        </SettingsRow>
      </SettingsCard>

      {/* Rules */}
      <div className="flex w-full flex-col gap-2">
        <RulesSectionHeader
          title="Rules"
          description={
            rules.length === 0
              ? "Instructions the agent follows without being asked."
              : `Instructions the agent follows without being asked. ${enabledRules} of ${rules.length} on.`
          }
        />
        <SettingsCard>
          {rules.map((rule) =>
            editingRule === rule.id ? (
              <RuleEditor key={rule.id} rule={rule} onSave={saveRule} onCancel={closeEditor} />
            ) : (
              <RuleRow
                key={rule.id}
                rule={rule}
                onToggle={(enabled) =>
                  setRules((list) => list.map((r) => (r.id === rule.id ? { ...r, enabled } : r)))
                }
                onAction={(action) => ruleAction(rule, action)}
              />
            ),
          )}
          {editingRule === null ? (
            <RuleEditor onSave={saveRule} onCancel={closeEditor} />
          ) : (
            <RulesAddRow
              ref={addRuleRef}
              title="Add rule"
              description={
                rules.length === 0
                  ? "No rules yet. Write the first instruction the agent should follow."
                  : "Write an instruction the agent should always follow."
              }
              onPress={() => setEditing({ kind: "rule", id: null })}
            />
          )}
        </SettingsCard>
      </div>

      {/* Workflows */}
      <div className="flex w-full flex-col gap-2">
        <RulesSectionHeader
          title="Workflows"
          description="Multi-step runs you start by typing a slash command in the composer."
        />
        <SettingsCard>
          {workflows.map((flow) =>
            editingWorkflow === flow.id ? (
              <WorkflowEditor
                key={flow.id}
                workflow={flow}
                takenTriggers={workflows.filter((w) => w.id !== flow.id).map((w) => w.trigger)}
                onSave={saveWorkflow}
                onCancel={closeEditor}
              />
            ) : (
              <WorkflowRow
                key={flow.id}
                workflow={flow}
                onToggle={(enabled) =>
                  setWorkflows((list) => list.map((w) => (w.id === flow.id ? { ...w, enabled } : w)))
                }
                onAction={(action) => workflowAction(flow, action)}
              />
            ),
          )}
          {workflows.length === 0 && (
            <p className="w-full py-3 pe-3 text-body-2-regular text-text-secondary">No workflows yet.</p>
          )}
        </SettingsCard>
      </div>

      <AlertDialog
        isOpen={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={deleteTarget?.kind === "workflow" ? "Delete this workflow?" : "Delete this rule?"}
        description={
          deleteTarget?.kind === "workflow"
            ? `${ltr(`/${deleteTarget.trigger ?? ""}`)} stops working in the composer. This can't be undone.`
            : `“${localize(deleteTarget?.name ?? "")}” stops applying to new chats. This can't be undone.`
        }
        confirmLabel={deleteTarget?.kind === "workflow" ? localize("Delete workflow") : localize("Delete rule")}
        cancelLabel={localize("Cancel")}
        onConfirm={confirmDelete}
      />
    </div>
  ));
}
