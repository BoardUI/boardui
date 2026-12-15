"use client";

import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { RiArrowRightSLine, RiCheckLine, RiDownload2Line } from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { Meter } from "@/components/base/meter/meter";
import { useSettingsModal } from "./settings-modal-context";
import { SettingsCard, SettingsRow, SettingsSectionLabel } from "./settings-rows";
import { cx } from "@/utils/cx";
import {
  BILLING_ACCOUNT,
  CARD_BRAND_NAMES,
  CURRENT_SUBSCRIPTION,
  DEFAULT_PAYMENT_CARD,
  INVOICES,
  MODEL_USAGE,
  findPlan,
  formatCount,
  formatEuro,
  renewalTotal,
  type Invoice,
  type ModelUsage,
} from "./settings-billing-data";
import { ChangePlanModal, PaymentMethodModal } from "./settings-billing-modals";
import { CardBrandTile, InvoiceStatusChip, ProviderLogo } from "./settings-billing-parts";

/** Keeps an invoice number in its own order inside a right-to-left sentence. */
const ltr = (value: string) => `\u2066${value}\u2069`;

/**
 * The settings modal's "Billing" page. A compact read of the workspace's
 * billing:
 *
 *   plan            Pro team with its cycle chip and Manage plan (the change
 *                   plan dialog), seats in use, and the next invoice.
 *   AI credits      this cycle's usage meter, then one row per model with its
 *                   provider logo, credits and share.
 *   payment method  the card on file with Update (the card dialog).
 *   invoices        the last three, with status chips and a download action,
 *                   and, given `billingHref`, a link to a full billing page.
 *
 * Saves raise the modal's own "Saved" toast through `useSettingsModal()`.
 * The page renders under the modal's title row and scroll region; the root
 * keeps the built-in pages' 24px section rhythm.
 */

export function SettingsBilling({
  billingHref,
}: {
  /** Where "View all invoices" goes, e.g. a full billing page. Without it the link is left out. */
  billingHref?: string;
} = {}) {
  const localize = useTemplateCopy();
  const { showSaved, close } = useSettingsModal();
  const [subscription, setSubscription] = useState(CURRENT_SUBSCRIPTION);
  const [card, setCard] = useState(DEFAULT_PAYMENT_CARD);
  const [planOpen, setPlanOpen] = useState(false);
  const [cardOpen, setCardOpen] = useState(false);
  const [quoteRequested, setQuoteRequested] = useState(false);

  const plan = findPlan(subscription.plan);
  const price = plan.price?.[subscription.cycle];
  const total = renewalTotal(subscription, BILLING_ACCOUNT.seats);
  const { creditsUsed, creditsIncluded, seats, seatsUsed, renewsOn } = BILLING_ACCOUNT;
  const usedPercent = Math.round((creditsUsed / creditsIncluded) * 100);
  const brand = localize(CARD_BRAND_NAMES[card.brand]);

  return localize((
    <div className="flex w-full flex-col gap-6">
      {/* Plan */}
      <div className="flex w-full flex-col gap-2">
        <SettingsSectionLabel>Plan</SettingsSectionLabel>
        <SettingsCard>
          <div
            className={cx(
              "flex w-full flex-col items-start gap-3 py-3 pe-2.5 sm:flex-row sm:items-center sm:justify-between",
              "border-b border-separator-border",
            )}
          >
            <div className="flex min-w-0 flex-col gap-0.5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <p className="text-body-medium text-text-primary">{plan.name}</p>
                <Chip variant="caption" color="neutral">
                  {subscription.cycle === "yearly" ? "Billed yearly" : "Billed monthly"}
                </Chip>
                {quoteRequested && (
                  <Chip variant="caption" color="blue">
                    Enterprise quote requested
                  </Chip>
                )}
              </div>
              <p className="text-body-2-regular text-text-secondary">
                {price !== undefined
                  ? `€${price} per seat each month, renews on ${localize(renewsOn)}`
                  : `Custom pricing, renews on ${localize(renewsOn)}`}
              </p>
            </div>
            <Button variant="secondary" size="small" className="shrink-0" onClick={() => setPlanOpen(true)}>
              Manage plan
            </Button>
          </div>
          <SettingsRow label="Seats" description={`${seatsUsed} of ${seats} in use`}>
            <Meter
              aria-label="Seats in use"
              value={seatsUsed}
              maxValue={seats}
              valueLabel={localize(`${seatsUsed} of ${seats} seats`)}
              className="w-20 shrink-0 sm:w-32"
            />
          </SettingsRow>
          <SettingsRow label="Next invoice" description={`${localize(renewsOn)}, charged to ${brand} ending ${card.last4}`}>
            <span className="shrink-0 text-body-medium whitespace-nowrap text-text-primary tabular-nums">
              {total === null ? "Custom" : formatEuro(total)}
            </span>
          </SettingsRow>
        </SettingsCard>
      </div>

      {/* AI credits */}
      <div className="flex w-full flex-col gap-2">
        <div className="flex w-full flex-col gap-0.5">
          <SettingsSectionLabel>AI credits</SettingsSectionLabel>
          <p className="w-full px-3 text-body-2-regular text-text-tertiary">
            {`Shared by all ${seatsUsed} members. Resets on ${localize(BILLING_ACCOUNT.creditsResetOn)}.`}
          </p>
        </div>
        <SettingsCard>
          <div className="flex w-full flex-col gap-2 border-b border-separator-border py-3 pe-3">
            <div className="flex w-full items-baseline justify-between gap-3">
              <p className="min-w-0 text-body-regular text-text-secondary">
                <span className="text-headline-medium text-text-primary tabular-nums">{formatCount(creditsUsed)}</span>{" "}
                {`of ${formatCount(creditsIncluded)} used`}
              </p>
              <span className="shrink-0 text-body-2-medium text-text-secondary tabular-nums">{`${usedPercent}%`}</span>
            </div>
            <Meter
              aria-label="AI credits used this cycle"
              value={creditsUsed}
              maxValue={creditsIncluded}
              valueLabel={localize(`${formatCount(creditsUsed)} of ${formatCount(creditsIncluded)} credits`)}
            />
          </div>
          {MODEL_USAGE.map((usage) => (
            <ModelRow key={usage.id} usage={usage} total={creditsUsed} />
          ))}
        </SettingsCard>
      </div>

      {/* Payment method */}
      <div className="flex w-full flex-col gap-2">
        <SettingsSectionLabel>Payment method</SettingsSectionLabel>
        <SettingsCard>
          <div className="flex min-h-[52px] w-full items-center gap-2.5 py-2.5 pe-2.5">
            {/* Below sm the name says the brand; the tile's width goes to the name. */}
            <CardBrandTile brand={card.brand} className="max-sm:hidden" />
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="truncate text-body-regular text-text-primary">{`${brand} ending in ${card.last4}`}</p>
              <p className="truncate text-body-2-regular text-text-secondary">{`Valid until ${card.expiry}`}</p>
            </div>
            <Button variant="secondary" size="small" className="shrink-0" onClick={() => setCardOpen(true)}>
              Update
            </Button>
          </div>
        </SettingsCard>
      </div>

      {/* Recent invoices */}
      <div className="flex w-full flex-col gap-2">
        <div className="flex w-full items-center justify-between gap-3">
          <SettingsSectionLabel className="w-auto">Recent invoices</SettingsSectionLabel>
          {billingHref && (
            <Link
              href={billingHref}
              onClick={close}
              className={cx(
                "flex shrink-0 items-center gap-0.5 rounded-sm pe-1 text-body-2-medium text-text-secondary",
                "outline-none transition-colors duration-150 ease",
                "hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring",
              )}
            >
              View all invoices
              <RiArrowRightSLine className="size-4 shrink-0 rtl:rotate-180" aria-hidden />
            </Link>
          )}
        </div>
        <SettingsCard>
          {INVOICES.slice(0, 3).map((invoice) => (
            <InvoiceRow key={invoice.number} invoice={invoice} />
          ))}
        </SettingsCard>
      </div>

      <ChangePlanModal
        isOpen={planOpen}
        onOpenChange={setPlanOpen}
        current={subscription}
        seats={seats}
        seatsUsed={seatsUsed}
        renewsOn={renewsOn}
        onChange={(next) => {
          setSubscription(next);
          setQuoteRequested(false);
          showSaved();
        }}
        onContactSales={() => setQuoteRequested(true)}
      />
      <PaymentMethodModal
        isOpen={cardOpen}
        onOpenChange={setCardOpen}
        current={card}
        onSave={(next) => {
          setCard(next);
          showSaved();
        }}
      />
    </div>
  ));
}

/** One model's share of this cycle's credits. */
function ModelRow({ usage, total }: { usage: ModelUsage; total: number }) {
  const localize = useTemplateCopy();
  const share = Math.round((usage.credits / total) * 100);
  return localize((
    <div className="flex min-h-[52px] w-full items-center gap-2.5 border-b border-separator-border py-2 pe-2.5 last:border-b-0">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border-button-default bg-background-primary-default shadow-xs">
        <ProviderLogo id={usage.logo} className="size-[18px]" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="truncate text-body-regular text-text-primary">{usage.model}</p>
        <p className="truncate text-body-2-regular text-text-secondary">{usage.provider}</p>
      </div>
      <span className="shrink-0 text-body-medium text-text-primary tabular-nums">{formatCount(usage.credits)}</span>
      <span className="w-9 shrink-0 text-end text-body-2-regular text-text-secondary tabular-nums">{`${share}%`}</span>
    </div>
  ));
}

/** Description, number and date, then the amount, status and a download. */
function InvoiceRow({ invoice }: { invoice: Invoice }) {
  const localize = useTemplateCopy();
  const [downloaded, setDownloaded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const download = () => {
    setDownloaded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setDownloaded(false), 2000);
  };

  const Icon = downloaded ? RiCheckLine : RiDownload2Line;

  return localize((
    <div className="flex min-h-[52px] w-full items-center gap-3 border-b border-separator-border py-2.5 pe-2.5 last:border-b-0">
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="truncate text-body-regular text-text-primary">{invoice.description}</p>
        {/* Phones show the date alone: number and date together don't fit
            beside the amount, status and download. */}
        <p className="truncate text-body-2-regular text-text-secondary">
          <span className="hidden sm:inline">{`${ltr(invoice.number)}, issued on ${localize(invoice.date)}`}</span>
          <span className="sm:hidden">{invoice.date}</span>
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-3">
        <span className="text-body-medium text-text-primary tabular-nums">{formatEuro(invoice.amount)}</span>
        <InvoiceStatusChip status={invoice.status} variant="caption" />
      </div>
      <button
        type="button"
        onClick={download}
        aria-label={downloaded ? `Invoice ${invoice.number} downloaded` : `Download ${invoice.number}`}
        className={cx(
          "flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md",
          "text-foreground-icon-secondary outline-none transition-colors duration-150 ease",
          "hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring",
        )}
      >
        <Icon className="size-4 shrink-0" aria-hidden />
      </button>
    </div>
  ));
}
