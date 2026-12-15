"use client";

import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";

import { useEffect, useRef, useState } from "react";
import { useSettingsModal } from "./settings-modal-context";
import { Button } from "@/components/base/buttons/button";
import { Kbd } from "@/components/base/kbd/kbd";
import { cx } from "@/utils/cx";
import { DesktopRow } from "./settings-desktop-row";

/**
 * The Desktop app page's "Quick entry" row: the shortcut shown as keys, and
 * Change, which records the next key combination.
 *
 * While recording, keys are caught on the window in the capture phase, so
 * nothing else on the page (Escape closing the modal included) sees them.
 * Held modifiers show as they are pressed. A combination needs ⌘, ⌥ or ⌃,
 * and the ones macOS keeps for itself are refused with a reason. Escape or
 * Cancel stops without a change; Tab stops and moves on as usual, and so
 * does a click anywhere outside the field and its buttons. A new shortcut
 * raises the modal's "Saved" toast.
 */

const DEFAULT_SHORTCUT = ["⌥", "Space"];

/** Combinations the system owns, as their joined key labels. */
const RESERVED = new Set(["⌘ Q", "⌘ W", "⌘ H", "⌘ M", "⌘ Tab", "⌘ Space", "⌃ Space", "⇧ ⌘ Q"]);

const MODIFIER_KEYS = new Set(["Meta", "Control", "Alt", "Shift", "AltGraph", "CapsLock", "Fn"]);

const NAMED_KEYS: Record<string, string> = {
  ArrowUp: "↑",
  ArrowDown: "↓",
  ArrowLeft: "←",
  ArrowRight: "→",
  Enter: "↩",
  Backspace: "⌫",
  Delete: "⌦",
  Tab: "Tab",
  Escape: "Esc",
};

/** Held modifiers in the macOS reading order: ⌃ ⌥ ⇧ ⌘. */
function modifiersOf(event: KeyboardEvent): string[] {
  return [
    event.ctrlKey && "⌃",
    event.altKey && "⌥",
    event.shiftKey && "⇧",
    event.metaKey && "⌘",
  ].filter((key): key is string => Boolean(key));
}

/** The pressed key's label, by physical key so ⌥ never turns K into ˚. */
function keyName(event: KeyboardEvent): string {
  const { code, key } = event;
  if (code === "Space") return "Space";
  if (code.startsWith("Key")) return code.slice(3);
  if (code.startsWith("Digit")) return code.slice(5);
  if (/^F\d{1,2}$/.test(code)) return code;
  return NAMED_KEYS[key] ?? (key.length === 1 ? key.toUpperCase() : key);
}

type Problem = "modifier" | "reserved" | null;

export function DesktopShortcutRow() {
  const localize = useTemplateCopy();
  const { showSaved } = useSettingsModal();
  const [keys, setKeys] = useState<string[]>(DEFAULT_SHORTCUT);
  const [recording, setRecording] = useState(false);
  const [held, setHeld] = useState<string[]>([]);
  const [problem, setProblem] = useState<Problem>(null);
  const recorderRef = useRef<HTMLDivElement>(null);

  const start = () => {
    setHeld([]);
    setProblem(null);
    setRecording(true);
  };
  const stop = () => {
    setRecording(false);
    setHeld([]);
    setProblem(null);
  };

  useEffect(() => {
    if (!recording) return;
    const finish = () => {
      setRecording(false);
      setHeld([]);
      setProblem(null);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const mods = modifiersOf(event);
      // Plain Tab leaves the recorder like any other field.
      if (event.key === "Tab" && mods.length === 0) {
        finish();
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      if (MODIFIER_KEYS.has(event.key)) {
        setHeld(mods);
        return;
      }
      if (event.key === "Escape" && mods.length === 0) {
        finish();
        return;
      }
      if (!event.metaKey && !event.ctrlKey && !event.altKey) {
        setProblem("modifier");
        return;
      }
      const combo = [...mods, keyName(event)];
      if (RESERVED.has(combo.join(" "))) {
        setHeld([]);
        setProblem("reserved");
        return;
      }
      setKeys(combo);
      finish();
      showSaved();
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (MODIFIER_KEYS.has(event.key)) setHeld(modifiersOf(event));
    };
    // Clicking elsewhere ends recording, so the keys go back to the page.
    const onPointerDown = (event: PointerEvent) => {
      if (!recorderRef.current?.contains(event.target as Node)) finish();
    };
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("keyup", onKeyUp, true);
    window.addEventListener("pointerdown", onPointerDown, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("keyup", onKeyUp, true);
      window.removeEventListener("pointerdown", onPointerDown, true);
    };
  }, [recording, showSaved]);

  const isDefault = keys.join(" ") === DEFAULT_SHORTCUT.join(" ");
  const needsModifier = problem === "modifier";
  const isReserved = problem === "reserved";
  const shown = recording ? held : keys;

  return localize((
    <DesktopRow
      label="Quick entry"
      tone={needsModifier || isReserved ? "error" : "default"}
      live={recording}
      description={
        !recording
          ? "Open a new chat from anywhere on your computer."
          : needsModifier
            ? "Include ⌘, ⌥ or ⌃ in the shortcut."
            : isReserved
              ? "macOS uses that shortcut. Try another one."
              : "Press the new shortcut. Esc cancels."
      }
    >
      {/* `contents`: the field and its buttons stay items of the row's flex. */}
      <div ref={recorderRef} className="contents">
        <div
          className={cx(
            // At rest the field hugs its keys, so both sides carry the same
            // 6px; while recording it holds a width, so it does not jump as
            // modifiers are pressed and released.
            "flex h-8 items-center gap-1 rounded-lg border bg-background-primary-default px-1.5 shadow-xs",
            "transition-[border-color,box-shadow] duration-150 ease",
            recording
              ? "min-w-[112px] border-accent-500 ring-2 ring-accent-500/20"
              : "border-border-button-default",
          )}
        >
          {shown.length > 0 ? (
            // Keys keep the macOS reading order (⌃ ⌥ ⇧ ⌘, then the key) in
            // every language.
            <span dir="ltr" className="flex items-center gap-1">
              {shown.map((key, index) => (
                // Quieter than the stock pill (its fill at 60%, which still
                // reads on the dark field), and squared like a key cap.
                <Kbd key={`${key}-${index}`} className="min-w-5 rounded-md bg-kbd-background/60 px-1.5">
                  {key}
                </Kbd>
              ))}
            </span>
          ) : (
            <span className="flex items-center gap-1.5 ps-0.5">
              <span aria-hidden className="size-1.5 shrink-0 animate-pulse rounded-full bg-accent-500 motion-reduce:animate-none" />
              <span className="text-body-2-regular whitespace-nowrap text-text-tertiary">Press keys</span>
            </span>
          )}
        </div>
        {!recording && !isDefault && (
          <Button
            variant="ghost"
            size="small"
            onClick={() => {
              setKeys(DEFAULT_SHORTCUT);
              showSaved();
            }}
          >
            Reset
          </Button>
        )}
        <Button variant="secondary" size="small" onClick={recording ? stop : start}>
          {recording ? "Cancel" : "Change"}
        </Button>
      </div>
    </DesktopRow>
  ));
}
