"use client";

import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";

import { useRef, useState } from "react";
import { RiEyeOffLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { Notification } from "@/components/base/notification/notification";
import { RadioGroup } from "@/components/base/radio/radio";
import { RadioCard } from "@/components/base/radio/radio-card";
import { Select, SelectItem } from "@/components/base/select/select";
import {
  DEVELOPER_TOKEN_ACCESS,
  DEVELOPER_TOKEN_EXPIRY,
  makeDeveloperSecret,
  type DeveloperToken,
  type DeveloperTokenAccess,
  type DeveloperTokenExpiry,
} from "./settings-developer-data";
import { DeveloperCopyButton } from "./settings-developer-parts";

/** The title sits 3px over the description: 1px tighter than the stock header. */
const HEADER_TIGHT = "[&_[slot=title]]:pb-[3px]";

/**
 * Generate (or regenerate) a personal access token, in two steps: the form,
 * then the secret, shown once with a copy button. The token joins the list
 * as soon as it is generated, so closing the secret step any way keeps it.
 *
 * Regenerating keeps the token's name and access and only asks for a new
 * expiry; the old secret stops working. Remount (key) per opening so every
 * opening starts on a fresh form.
 */
export function DeveloperTokenModal({
  isOpen,
  onOpenChange,
  regenerate,
  takenNames,
  seed,
  onSave,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  /** The token to regenerate; null generates a new one. */
  regenerate: DeveloperToken | null;
  /** Lowercased names of the other tokens. */
  takenNames: string[];
  /** Seeds the demo secret, so each generation gets a different one. */
  seed: number;
  /** Adds the token, or replaces the one with the same id. */
  onSave: (token: DeveloperToken) => void;
}) {
  const localize = useTemplateCopy();
  const [step, setStep] = useState<"form" | "secret">("form");
  const [name, setName] = useState(regenerate?.name ?? "");
  const [access, setAccess] = useState<DeveloperTokenAccess>(regenerate?.access ?? "read");
  const [expiry, setExpiry] = useState<DeveloperTokenExpiry>("30d");
  const [secret, setSecret] = useState("");
  const saved = useRef(false);

  const trimmed = name.trim();
  const nameTaken = !regenerate && takenNames.includes(trimmed.toLowerCase());
  const canSave = trimmed !== "" && !nameTaken;

  const save = () => {
    if (!canSave || saved.current) return;
    saved.current = true;
    const value = makeDeveloperSecret(seed * 7919 + trimmed.length);
    const option = DEVELOPER_TOKEN_EXPIRY.find((item) => item.id === expiry) ?? DEVELOPER_TOKEN_EXPIRY[0];
    onSave({
      id: regenerate?.id ?? `pat_new_${seed}`,
      name: trimmed,
      last4: value.slice(-4),
      access,
      lastUsed: "Never used",
      expires: option.expires,
      state: "active",
    });
    setSecret(value);
    setStep("secret");
  };

  return localize((
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="md">
      {({ close }) =>
        step === "form" ? (
          <>
            <ModalHeader
              closeLabel={localize("Close")}
              className={HEADER_TIGHT}
              title={regenerate ? `Regenerate the ${localize(regenerate.name)} token` : "Generate access token"}
              description={
                regenerate
                  ? "The current secret stops working right away. Anything that uses it needs the new one."
                  : "Tokens act as you. Give each script or tool its own, so you can revoke one alone."
              }
            />
            <ModalBody>
              <form
                id="developer-token-form"
                className="flex flex-col gap-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  save();
                }}
              >
                {!regenerate && (
                  <>
                    <Input
                      label="Name"
                      placeholder="Raycast extension"
                      hint={localize("Shown in your token list, so you know what uses it.")}
                      value={name}
                      onChange={setName}
                      isInvalid={nameTaken}
                      errorMessage={localize("You already have a token with this name.")}
                      isRequired
                      autoFocus
                    />
                    <div className="flex flex-col gap-1.5">
                      <p id="developer-token-access" className="text-body-medium text-text-primary">
                        Access
                      </p>
                      <RadioGroup
                        aria-labelledby="developer-token-access"
                        value={access}
                        onChange={(value) => setAccess(value as DeveloperTokenAccess)}
                      >
                        {DEVELOPER_TOKEN_ACCESS.map((option) => (
                          <RadioCard
                            key={option.id}
                            value={option.id}
                            title={option.label}
                            description={option.description}
                            // 12px all round, and a 12px corner to match.
                            className="rounded-xl p-3"
                          />
                        ))}
                      </RadioGroup>
                    </div>
                  </>
                )}
                <Select
                  label="Expires after"
                  selectedKey={expiry}
                  onSelectionChange={(key) => key != null && setExpiry(key as DeveloperTokenExpiry)}
                  triggerClassName="w-full"
                  popoverClassName="w-(--trigger-width)"
                >
                  {DEVELOPER_TOKEN_EXPIRY.map((option) => (
                    <SelectItem key={option.id} id={option.id} textValue={option.label}>
                      {option.label}
                    </SelectItem>
                  ))}
                </Select>
              </form>
            </ModalBody>
            <ModalFooter>
              <Button variant="secondary" onClick={close}>
                Cancel
              </Button>
              <Button type="submit" form="developer-token-form" disabled={!canSave}>
                {regenerate ? "Regenerate" : "Generate token"}
              </Button>
            </ModalFooter>
          </>
        ) : (
          <>
            <ModalHeader
              closeLabel={localize("Close")}
              className={HEADER_TIGHT}
              title="Copy your new token"
              description={`${trimmed} is ready. Keep it somewhere safe, like a password.`}
            />
            <ModalBody>
              <div className="flex flex-col gap-4">
                <Notification
                  status="information"
                  icon={RiEyeOffLine}
                  dismissible={false}
                  title="You won't see this token again"
                  description="Copy it now. If it gets lost, regenerate it from the list."
                  className="pe-4 shadow-none"
                />
                <div className="flex flex-col gap-1">
                  <p className="text-body-medium text-text-primary">Token</p>
                  {/* Shown once, so it wraps rather than truncates on a phone. */}
                  <div className="flex min-h-10 w-full items-center gap-2 rounded-2lg bg-background-tertiary-default py-1 ps-3 pe-1">
                    <code
                      dir="ltr"
                      className="min-w-0 flex-1 font-mono text-body-2-regular break-all text-text-primary select-all"
                    >
                      {secret}
                    </code>
                    <DeveloperCopyButton value={secret} label="Copy token" />
                  </div>
                </div>
              </div>
            </ModalBody>
            <ModalFooter>
              <Button onClick={close} className="w-full">
                Done
              </Button>
            </ModalFooter>
          </>
        )
      }
    </Modal>
  ));
}
