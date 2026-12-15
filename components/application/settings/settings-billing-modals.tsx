"use client";

import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";

import { useId, useState, type FormEvent } from "react";
import { RiBankCardLine, RiCheckboxCircleFill, RiLockLine, RiMastercardFill, RiVisaFill } from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { RadioGroup } from "@/components/base/radio/radio";
import { RadioCard } from "@/components/base/radio/radio-card";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import {
  BILLING_PLANS,
  CARD_BRAND_NAMES,
  detectCardBrand,
  findPlan,
  formatEuro,
  passesLuhn,
  renewalTotal,
  type BillingCycle,
  type BillingPlanId,
  type BillingSubscription,
  type CardBrand,
  type PaymentCard,
} from "./settings-billing-data";

/**
 * The two billing dialogs shared by the modal's Billing page and the team
 * Billing page: change plan (billing cycle + plan cards + what the next
 * renewal costs) and update the payment card (validated card form).
 *
 * Both keep their draft inside the dialog, which unmounts on close, so every
 * open starts from the current plan or an empty form.
 */

/* ------------------------------------------------------------ change plan */

export interface ChangePlanModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  current: BillingSubscription;
  /** Seats the renewal charges for. */
  seats: number;
  /** Members today: plans with a lower seat cap can't be picked. */
  seatsUsed: number;
  renewsOn: string;
  onChange: (next: BillingSubscription) => void;
  /** Picking Enterprise asks for a quote instead of switching. */
  onContactSales?: () => void;
}

export function ChangePlanModal({ isOpen, onOpenChange, ...props }: ChangePlanModalProps) {
  const localize = useTemplateCopy();
  return localize((
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="lg">
      {({ close }) => <ChangePlanContent {...props} close={close} />}
    </Modal>
  ));
}

function ChangePlanContent({
  close,
  current,
  seats,
  seatsUsed,
  renewsOn,
  onChange,
  onContactSales,
}: Omit<ChangePlanModalProps, "isOpen" | "onOpenChange"> & { close: () => void }) {
  const localize = useTemplateCopy();
  const [cycle, setCycle] = useState<BillingCycle>(current.cycle);
  const [planId, setPlanId] = useState<BillingPlanId>(current.plan);
  const plan = findPlan(planId);
  const total = renewalTotal({ plan: planId, cycle }, seats);
  const isEnterprise = planId === "enterprise";
  const unchanged = planId === current.plan && cycle === current.cycle;

  const confirmLabel = unchanged
    ? "Current plan"
    : isEnterprise
      ? "Contact sales"
      : planId === current.plan
        ? cycle === "yearly"
          ? "Switch to yearly"
          : "Switch to monthly"
        : `Switch to ${localize(plan.name)}`;

  const confirm = () => {
    if (unchanged) return;
    if (isEnterprise) onContactSales?.();
    else onChange({ plan: planId, cycle });
    close();
  };

  return localize((
    <>
      <ModalHeader
        closeLabel={localize("Close")}
        title="Change plan"
        description={`Pick a plan and a billing cycle. Changes start at your next renewal, on ${localize(renewsOn)}.`}
      />
      <ModalBody>
        <div className="flex flex-col gap-4 pb-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SegmentedControl
              aria-label="Billing cycle"
              selectedKeys={[cycle]}
              onSelectionChange={(keys) => {
                const next = [...keys][0];
                if (next) setCycle(next as BillingCycle);
              }}
            >
              <SegmentedControlItem id="monthly">Billed monthly</SegmentedControlItem>
              <SegmentedControlItem id="yearly">Billed yearly</SegmentedControlItem>
            </SegmentedControl>
            <span className="text-body-2-regular text-text-secondary">Yearly saves up to 21%</span>
          </div>

          {/* Side by side from 640px, each card read top to bottom: the name
              beside its radio, a row kept for the chip so the three prices
              stay level, then the price. Stacked on a phone. */}
          <RadioGroup
            aria-label="Plan"
            value={planId}
            onChange={(value) => setPlanId(value as BillingPlanId)}
            className="grid grid-cols-1 sm:grid-cols-3"
          >
            {BILLING_PLANS.map((option) => {
              const tooSmall = option.maxSeats !== null && option.maxSeats < seatsUsed;
              const isCurrent = option.id === current.plan;
              return (
                <RadioCard
                  key={option.id}
                  value={option.id}
                  isDisabled={tooSmall}
                  className="h-full items-start p-3"
                  title={option.name}
                  description={
                    <span className="flex flex-col whitespace-normal">
                      <span className="flex h-[22px] items-center">
                        {isCurrent && (
                          <Chip variant="caption" color="neutral">
                            Current
                          </Chip>
                        )}
                        {tooSmall && (
                          <Chip variant="caption" color="neutral">
                            {`Up to ${option.maxSeats} seats`}
                          </Chip>
                        )}
                      </span>
                      <span className="mt-3 text-title-2-medium text-text-primary tabular-nums">
                        {option.price ? `€${option.price[cycle]}` : "Custom"}
                      </span>
                      <span className="text-body-2-regular text-text-secondary">
                        {option.price ? "per seat each month" : "for 50 seats or more"}
                      </span>
                    </span>
                  }
                />
              );
            })}
          </RadioGroup>

          <div className="flex flex-col gap-2 rounded-2lg bg-background-secondary-default p-3">
            <p className="text-body-2-medium text-text-secondary">{`Included in ${localize(plan.name)}`}</p>
            <ul className="grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-2">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-1.5 text-body-2-regular text-text-primary">
                  <RiCheckboxCircleFill className="mt-px size-4 shrink-0 text-foreground-icon-tertiary" aria-hidden />
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-end justify-between gap-3 border-t border-separator-border pt-3">
            <div className="flex min-w-0 flex-col">
              <span className="text-body-2-regular text-text-secondary">
                {isEnterprise
                  ? "Our sales team prepares a quote"
                  : cycle === "yearly"
                    ? `${seats} seats, billed yearly`
                    : `${seats} seats, billed monthly`}
              </span>
              <span className="text-headline-medium text-text-primary tabular-nums">
                {total === null ? "Custom quote" : formatEuro(total)}
              </span>
            </div>
            {total !== null && (
              <span className="shrink-0 pb-0.5 text-body-2-regular text-text-secondary">
                {cycle === "yearly" ? "each year" : "each month"}
              </span>
            )}
          </div>
        </div>
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" onClick={close}>
          Cancel
        </Button>
        <Button disabled={unchanged} onClick={confirm}>
          {confirmLabel}
        </Button>
      </ModalFooter>
    </>
  ));
}

/* --------------------------------------------------------- payment method */

export interface PaymentMethodModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  /** The card being replaced, named in the description. */
  current: PaymentCard;
  onSave: (card: PaymentCard) => void;
}

export function PaymentMethodModal({ isOpen, onOpenChange, ...props }: PaymentMethodModalProps) {
  const localize = useTemplateCopy();
  return localize((
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="md">
      {({ close }) => <PaymentMethodForm {...props} close={close} />}
    </Modal>
  ));
}

type CardField = "number" | "expiry" | "cvc" | "name";

const BRAND_FIELD_ICONS: Record<CardBrand, typeof RiBankCardLine> = {
  visa: RiVisaFill,
  mastercard: RiMastercardFill,
  amex: RiBankCardLine,
  card: RiBankCardLine,
};

/** "4242424242424242" → "4242 4242 4242 4242" (American Express groups 4-6-5). */
function formatCardNumber(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 19);
  if (/^3[47]/.test(digits)) {
    return [digits.slice(0, 4), digits.slice(4, 10), digits.slice(10, 15)].filter(Boolean).join(" ");
  }
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

/** "0828" → "08/28". */
function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

function PaymentMethodForm({
  close,
  current,
  onSave,
}: Omit<PaymentMethodModalProps, "isOpen" | "onOpenChange"> & { close: () => void }) {
  const localize = useTemplateCopy();
  const formId = useId();
  const [number, setNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [name, setName] = useState("");
  const [errors, setErrors] = useState<Partial<Record<CardField, string>>>({});

  const digits = number.replace(/\D/g, "");
  const brand = detectCardBrand(digits);

  const clearError = (field: CardField) =>
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: Partial<Record<CardField, string>> = {};
    if (!passesLuhn(digits)) next.number = "Enter a valid card number.";

    const [mm, yy] = expiry.split("/").map(Number);
    // The clock is read on submit only, never while rendering.
    const now = new Date();
    const thisYear = now.getFullYear() % 100;
    const thisMonth = now.getMonth() + 1;
    if (!/^\d{2}\/\d{2}$/.test(expiry) || mm < 1 || mm > 12) next.expiry = "Use the MM/YY format.";
    else if (yy < thisYear || (yy === thisYear && mm < thisMonth)) next.expiry = "This card has expired.";

    if (!/^\d{3,4}$/.test(cvc)) next.cvc = "Enter the 3 or 4 digits on the back.";
    if (name.trim().length < 2) next.name = "Enter the name on the card.";

    setErrors(next);
    if (Object.keys(next).length > 0) return;
    onSave({ brand, last4: digits.slice(-4), expiry });
    close();
  };

  return localize((
    <>
      <ModalHeader
        closeLabel={localize("Close")}
        title="Update payment method"
        description={`Replaces ${localize(CARD_BRAND_NAMES[current.brand])} ending ${current.last4}. Open and future invoices are charged to the new card.`}
      />
      <ModalBody>
        <form id={formId} noValidate onSubmit={submit} className="flex flex-col gap-4 pb-1">
          <Input
            label="Card number"
            placeholder="1234 1234 1234 1234"
            inputMode="numeric"
            autoComplete="cc-number"
            inputDir="ltr"
            leadingIcon={BRAND_FIELD_ICONS[brand]}
            value={number}
            onChange={(value) => {
              setNumber(formatCardNumber(value));
              clearError("number");
            }}
            isInvalid={!!errors.number}
            errorMessage={localize(errors.number)}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Expiry"
              placeholder="MM/YY"
              inputMode="numeric"
              autoComplete="cc-exp"
              inputDir="ltr"
              value={expiry}
              onChange={(value) => {
                setExpiry(formatExpiry(value));
                clearError("expiry");
              }}
              isInvalid={!!errors.expiry}
              errorMessage={localize(errors.expiry)}
            />
            <Input
              label="CVC"
              placeholder="123"
              inputMode="numeric"
              autoComplete="cc-csc"
              inputDir="ltr"
              value={cvc}
              onChange={(value) => {
                setCvc(value.replace(/\D/g, "").slice(0, 4));
                clearError("cvc");
              }}
              isInvalid={!!errors.cvc}
              errorMessage={localize(errors.cvc)}
            />
          </div>
          <Input
            label="Name on card"
            placeholder="As printed on the card"
            autoComplete="cc-name"
            value={name}
            onChange={(value) => {
              setName(value);
              clearError("name");
            }}
            isInvalid={!!errors.name}
            errorMessage={localize(errors.name)}
          />
          <p className="flex items-start gap-1.5 text-body-2-regular text-text-secondary">
            <RiLockLine className="mt-px size-4 shrink-0 text-foreground-icon-tertiary" aria-hidden />
            Card details go straight to the payment processor. Only the last four digits are kept here.
          </p>
        </form>
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" onClick={close}>
          Cancel
        </Button>
        <Button type="submit" form={formId}>
          Save card
        </Button>
      </ModalFooter>
    </>
  ));
}
