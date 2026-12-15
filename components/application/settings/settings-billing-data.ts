/**
 * Billing data shared by the settings modal's Billing page and the team
 * settings Billing page, so both show the same plan, credits, card and
 * invoices. Everything is fixed (no clock, no randomness), so the server and
 * the client render the same markup.
 *
 * The workspace is on Pro team, billed yearly: 30 seats bought, 24 in use,
 * renewing on 14 Jan 2027. AI credits reset monthly, on the 14th.
 */

export type BillingPlanId = "starter" | "pro" | "enterprise";
export type BillingCycle = "monthly" | "yearly";

export interface BillingPlan {
  id: BillingPlanId;
  name: string;
  /** Euros per seat each month, by billing cycle. `null` is custom pricing. */
  price: Record<BillingCycle, number> | null;
  /** Seat cap, `null` for none. */
  maxSeats: number | null;
  /** What the plan includes, most important first. */
  features: string[];
}

export const BILLING_PLANS: BillingPlan[] = [
  {
    id: "starter",
    name: "Starter",
    price: { monthly: 19, yearly: 15 },
    maxSeats: 10,
    features: [
      "20,000 AI credits a month",
      "Up to 10 seats",
      "50 GB of storage",
      "Shared projects and boards",
      "30 days of version history",
      "Email support",
    ],
  },
  {
    id: "pro",
    name: "Pro team",
    price: { monthly: 59, yearly: 49 },
    maxSeats: 50,
    features: [
      "100,000 AI credits a month",
      "Up to 50 seats",
      "250 GB of storage",
      "SSO with Google and Okta",
      "Unlimited version history",
      "Priority support",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: null,
    maxSeats: null,
    features: [
      "Custom credit pools",
      "Unlimited seats",
      "Unlimited storage",
      "Audit logs and SCIM provisioning",
      "Unlimited version history",
      "A dedicated success manager",
    ],
  },
];

export interface BillingSubscription {
  plan: BillingPlanId;
  cycle: BillingCycle;
}

export const CURRENT_SUBSCRIPTION: BillingSubscription = { plan: "pro", cycle: "yearly" };

/** Seats, renewal and the usage cycle. */
export const BILLING_ACCOUNT = {
  workspace: "Board team",
  seatsUsed: 24,
  seats: 30,
  renewsOn: "14 Jan 2027",
  creditsUsed: 61_240,
  creditsIncluded: 100_000,
  cycleStartedOn: "14 Nov",
  creditsResetOn: "14 Dec 2026",
  storageUsedGb: 142,
  storageGb: 250,
  billingEmail: "hi@boardui.com",
};

/* ------------------------------------------------------------ AI credits */

export interface ModelUsage {
  id: string;
  model: string;
  provider: string;
  /** Which provider's logo `ProviderLogo` draws beside the model. */
  logo: "anthropic" | "openai" | "gemini" | "xai" | "mistral" | "meta";
  credits: number;
}

/** This cycle's 61,240 credits, split by model. */
export const MODEL_USAGE: ModelUsage[] = [
  { id: "sonnet-5", model: "Sonnet 5", provider: "Anthropic", logo: "anthropic", credits: 24_180 },
  { id: "gpt-5-5", model: "GPT-5.5", provider: "OpenAI", logo: "openai", credits: 16_920 },
  { id: "gemini-3-5-pro", model: "Gemini 3.5 Pro", provider: "Google", logo: "gemini", credits: 9_860 },
  { id: "grok-5", model: "Grok 5", provider: "xAI", logo: "xai", credits: 5_140 },
  { id: "mistral-large-3", model: "Mistral Large 3", provider: "Mistral", logo: "mistral", credits: 3_260 },
  { id: "llama-5", model: "Llama 5", provider: "Meta", logo: "meta", credits: 1_880 },
];

/* --------------------------------------------------------- payment card */

export type CardBrand = "visa" | "mastercard" | "amex" | "card";

export interface PaymentCard {
  brand: CardBrand;
  last4: string;
  /** MM/YY */
  expiry: string;
}

export const DEFAULT_PAYMENT_CARD: PaymentCard = { brand: "visa", last4: "4242", expiry: "08/28" };

export const CARD_BRAND_NAMES: Record<CardBrand, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "American Express",
  card: "Card",
};

/** Brand from the leading digits (enough for a picker's icon and label). */
export function detectCardBrand(digits: string): CardBrand {
  if (/^4/.test(digits)) return "visa";
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "mastercard";
  if (/^3[47]/.test(digits)) return "amex";
  return "card";
}

/** The Luhn checksum every real card number passes. */
export function passesLuhn(digits: string): boolean {
  if (!/^\d{13,19}$/.test(digits)) return false;
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}

/* ------------------------------------------------------------- invoices */

export type InvoiceStatus = "paid" | "open" | "failed" | "processing" | "refunded";

export interface Invoice {
  number: string;
  /** Display date. */
  date: string;
  /** ISO date, for sorting. */
  iso: string;
  description: string;
  /** Euros. */
  amount: number;
  status: InvoiceStatus;
}

/**
 * Newest first, back to the team's first month. INV-2082 is still clearing,
 * INV-2081 is due, INV-2080 failed, and two credit packs were refunded. The
 * seats add up: 5 at the start, 20 at the yearly switch, 30 today.
 */
export const INVOICES: Invoice[] = [
  { number: "INV-2082", date: "2 Dec 2026", iso: "2026-12-02", description: "Extra credits, 100,000", amount: 75, status: "processing" },
  { number: "INV-2081", date: "1 Dec 2026", iso: "2026-12-01", description: "Extra credits, 25,000", amount: 20, status: "open" },
  { number: "INV-2080", date: "18 Nov 2026", iso: "2026-11-18", description: "Extra credits, 50,000", amount: 40, status: "failed" },
  { number: "INV-2079", date: "2 Nov 2026", iso: "2026-11-02", description: "Extra credits, 25,000", amount: 20, status: "paid" },
  { number: "INV-2078", date: "6 Oct 2026", iso: "2026-10-06", description: "Extra credits, 25,000", amount: 20, status: "paid" },
  { number: "INV-2077", date: "14 Sep 2026", iso: "2026-09-14", description: "5 seats added, prorated", amount: 980, status: "paid" },
  { number: "INV-2076", date: "4 Aug 2026", iso: "2026-08-04", description: "Extra credits, 50,000", amount: 40, status: "refunded" },
  { number: "INV-2075", date: "1 Jul 2026", iso: "2026-07-01", description: "Extra credits, 25,000", amount: 20, status: "paid" },
  { number: "INV-2074", date: "3 Jun 2026", iso: "2026-06-03", description: "5 seats added, prorated", amount: 1_715, status: "paid" },
  { number: "INV-2073", date: "12 May 2026", iso: "2026-05-12", description: "Extra credits, 25,000", amount: 20, status: "paid" },
  { number: "INV-2072", date: "2 Mar 2026", iso: "2026-03-02", description: "Extra credits, 25,000", amount: 20, status: "paid" },
  { number: "INV-2071", date: "14 Jan 2026", iso: "2026-01-14", description: "Pro team, yearly, 20 seats", amount: 11_760, status: "paid" },
  { number: "INV-2070", date: "14 Dec 2025", iso: "2025-12-14", description: "Pro team, monthly, 16 seats", amount: 944, status: "paid" },
  { number: "INV-2069", date: "14 Nov 2025", iso: "2025-11-14", description: "Pro team, monthly, 16 seats", amount: 944, status: "paid" },
  { number: "INV-2068", date: "14 Oct 2025", iso: "2025-10-14", description: "Pro team, monthly, 12 seats", amount: 708, status: "paid" },
  { number: "INV-2067", date: "22 Sep 2025", iso: "2025-09-22", description: "Extra credits, 50,000", amount: 40, status: "paid" },
  { number: "INV-2066", date: "14 Sep 2025", iso: "2025-09-14", description: "Pro team, monthly, 12 seats", amount: 708, status: "paid" },
  { number: "INV-2065", date: "14 Aug 2025", iso: "2025-08-14", description: "Pro team, monthly, 10 seats", amount: 590, status: "paid" },
  { number: "INV-2064", date: "14 Jul 2025", iso: "2025-07-14", description: "Pro team, monthly, 10 seats", amount: 590, status: "paid" },
  { number: "INV-2063", date: "30 Jun 2025", iso: "2025-06-30", description: "Extra credits, 25,000", amount: 20, status: "refunded" },
  { number: "INV-2062", date: "14 Jun 2025", iso: "2025-06-14", description: "Pro team, monthly, 8 seats", amount: 472, status: "paid" },
  { number: "INV-2061", date: "14 May 2025", iso: "2025-05-14", description: "Pro team, monthly, 8 seats", amount: 472, status: "paid" },
  { number: "INV-2060", date: "14 Apr 2025", iso: "2025-04-14", description: "Pro team, monthly, 8 seats", amount: 472, status: "paid" },
  { number: "INV-2059", date: "14 Mar 2025", iso: "2025-03-14", description: "Pro team, monthly, 5 seats", amount: 295, status: "paid" },
  { number: "INV-2058", date: "14 Feb 2025", iso: "2025-02-14", description: "Pro team, monthly, 5 seats", amount: 295, status: "paid" },
  { number: "INV-2057", date: "14 Jan 2025", iso: "2025-01-14", description: "Pro team, monthly, 5 seats", amount: 295, status: "paid" },
];

export const INVOICE_STATUS: Record<
  InvoiceStatus,
  { label: string; color: "lime" | "yellow" | "rose" | "blue" | "neutral" }
> = {
  paid: { label: "Paid", color: "lime" },
  open: { label: "Due", color: "yellow" },
  failed: { label: "Failed", color: "rose" },
  processing: { label: "Processing", color: "blue" },
  refunded: { label: "Refunded", color: "neutral" },
};

/* ---------------------------------------------------------------- money */

const EURO = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const WHOLE = new Intl.NumberFormat("en-US");

/** "€17,640.00". Fixed to en-US digits so server and client agree. */
export function formatEuro(amount: number): string {
  return `€${EURO.format(amount)}`;
}

/** "61,240". */
export function formatCount(value: number): string {
  return WHOLE.format(value);
}

export function findPlan(id: BillingPlanId): BillingPlan {
  return BILLING_PLANS.find((plan) => plan.id === id) ?? BILLING_PLANS[1];
}

/**
 * What the next renewal charges: seats × the seat price, for twelve months
 * on yearly billing or one on monthly. `null` for custom pricing.
 */
export function renewalTotal(subscription: BillingSubscription, seats: number): number | null {
  const plan = findPlan(subscription.plan);
  if (!plan.price) return null;
  const months = subscription.cycle === "yearly" ? 12 : 1;
  return plan.price[subscription.cycle] * seats * months;
}
