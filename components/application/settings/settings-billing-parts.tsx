"use client";

import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";

import { useId } from "react";
import { RiBankCardFill, RiMastercardFill, RiVisaFill } from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { cx } from "@/utils/cx";
import { INVOICE_STATUS, type CardBrand, type InvoiceStatus } from "./settings-billing-data";

/**
 * Small pieces shared by the modal's Billing page and the team Billing page:
 * the provider logo, the invoice status chip, and the card brand tile.
 */

export type ProviderLogoId = "anthropic" | "openai" | "gemini" | "xai" | "mistral" | "meta";

// Its own const: the copy scanner reads a string under a `meta:` key as display text.
const META_PATH =
  "M6.897 4c1.915 0 3.516.932 5.43 3.376l.282-.373c.19-.246.383-.484.58-.71l.313-.35C14.588 4.788 15.792 4 17.225 4c1.273 0 2.469.557 3.491 1.516l.218.213c1.73 1.765 2.917 4.71 3.053 8.026l.011.392.002.25c0 1.501-.28 2.759-.818 3.7l-.14.23-.108.153c-.301.42-.664.758-1.086 1.009l-.265.142-.087.04a3.493 3.493 0 01-.302.118 4.117 4.117 0 01-1.33.208c-.524 0-.996-.067-1.438-.215-.614-.204-1.163-.56-1.726-1.116l-.227-.235c-.753-.812-1.534-1.976-2.493-3.586l-1.43-2.41-.544-.895-1.766 3.13-.343.592C7.597 19.156 6.227 20 4.356 20c-1.21 0-2.205-.42-2.936-1.182l-.168-.184c-.484-.573-.837-1.311-1.043-2.189l-.067-.32a8.69 8.69 0 01-.136-1.288L0 14.468c.002-.745.06-1.49.174-2.23l.1-.573c.298-1.53.828-2.958 1.536-4.157l.209-.34c1.177-1.83 2.789-3.053 4.615-3.16L6.897 4zm-.033 2.615l-.201.01c-.83.083-1.606.673-2.252 1.577l-.138.199-.01.018c-.67 1.017-1.185 2.378-1.456 3.845l-.004.022a12.591 12.591 0 00-.207 2.254l.002.188c.004.18.017.36.04.54l.043.291c.092.503.257.908.486 1.208l.117.137c.303.323.698.492 1.17.492 1.1 0 1.796-.676 3.696-3.641l2.175-3.4.454-.701-.139-.198C9.11 7.3 8.084 6.616 6.864 6.616zm10.196-.552l-.176.007c-.635.048-1.223.359-1.82.933l-.196.198c-.439.462-.887 1.064-1.367 1.807l.266.398c.18.274.362.56.55.858l.293.475 1.396 2.335.695 1.114c.583.926 1.03 1.6 1.408 2.082l.213.262c.282.326.529.54.777.673l.102.05c.227.1.457.138.718.138.176.002.35-.023.518-.073.338-.104.61-.32.813-.637l.095-.163.077-.162c.194-.459.29-1.06.29-1.785l-.006-.449c-.08-2.871-.938-5.372-2.2-6.798l-.176-.189c-.67-.683-1.444-1.074-2.27-1.074z";

const PROVIDER_PATHS: Record<ProviderLogoId, string> = {
  anthropic:
    "M3.528 11.97L7.074 9.99L7.128 9.81L7.074 9.72H6.894L6.3 9.684L4.284 9.63L2.52 9.54L0.81 9.45L0.378 9.36L0 8.82L0.036 8.55L0.396 8.316L0.918 8.352L2.052 8.442L3.762 8.55L5.004 8.622L6.84 8.838H7.128L7.164 8.712L7.074 8.64L7.002 8.568L5.22 7.38L3.312 6.12L2.304 5.382L1.764 5.022L1.494 4.662L1.386 3.906L1.872 3.366L2.538 3.42L2.7 3.456L3.366 3.978L4.806 5.076L6.66 6.48L6.93 6.696L7.038 6.624L7.056 6.57L6.93 6.372L5.94 4.5L4.86 2.628L4.374 1.854L4.248 1.386C4.194 1.206 4.176 1.026 4.176 0.846L4.716 0.09L5.04 0L5.796 0.108L6.084 0.36L6.552 1.44L7.29 3.114L8.46 5.382L8.82 6.066L9 6.678L9.054 6.858H9.18V6.768L9.27 5.472L9.45 3.906L9.63 1.89L9.684 1.314L9.972 0.63L10.512 0.27L10.98 0.468L11.34 0.99L11.286 1.314L11.088 2.7L10.62 4.878L10.35 6.354H10.512L10.692 6.156L11.43 5.184L12.672 3.636L13.212 3.006L13.86 2.34L14.274 2.016H15.048L15.606 2.862L15.354 3.744L14.562 4.752L13.896 5.598L12.942 6.876L12.366 7.902L12.42 7.974H12.546L14.706 7.506L15.858 7.308L17.226 7.074L17.856 7.362L17.928 7.65L17.676 8.262L16.2 8.622L14.472 8.982L11.898 9.576L11.862 9.594L11.898 9.648L13.05 9.756L13.554 9.792H14.778L17.046 9.972L17.64 10.332L17.982 10.818L17.928 11.178L17.01 11.646L15.786 11.358L12.906 10.674L11.934 10.44H11.79V10.512L12.618 11.322L14.112 12.672L16.02 14.418L16.11 14.85L15.876 15.21L15.624 15.174L13.968 13.914L13.32 13.374L11.88 12.15H11.79V12.276L12.114 12.762L13.878 15.408L13.968 16.218L13.842 16.47L13.374 16.65L12.888 16.542L11.844 15.102L10.764 13.482L9.918 12.006L9.828 12.078L9.306 17.514L9.072 17.784L8.532 18L8.082 17.64L7.83 17.1L8.082 15.984L8.37 14.544L8.604 13.392L8.82 11.97L8.946 11.502V11.466H8.82L7.74 12.96L6.12 15.174L4.824 16.542L4.518 16.668L3.978 16.398L4.032 15.894L4.32 15.48L6.12 13.176L7.2 11.754L7.92 10.926L7.902 10.836H7.848L3.096 13.932L2.25 14.04L1.89 13.68L1.926 13.14L2.106 12.96L3.546 11.97H3.528Z",
  openai:
    "M16.709 7.36715C17.1173 6.14146 16.9767 4.79877 16.3237 3.6839C15.3415 1.9739 13.3672 1.09415 11.4389 1.50815C10.5811 0.541771 9.34865 -0.00779151 8.05659 8.34881e-05C6.08559 -0.00441651 4.33678 1.26458 3.7304 3.13996C2.46421 3.39927 1.37128 4.19183 0.731715 5.31515C-0.257723 7.02065 -0.0321605 9.17052 1.28971 10.633C0.881339 11.8587 1.02196 13.2014 1.67503 14.3163C2.65715 16.0263 4.63153 16.906 6.55978 16.492C7.41703 17.4584 8.65003 18.008 9.94209 17.9995C11.9142 18.0046 13.6636 16.7345 14.27 14.8574C15.5362 14.5981 16.6291 13.8055 17.2687 12.6822C18.257 10.9767 18.0308 8.82852 16.7095 7.36602L16.709 7.36715ZM9.94322 16.8233C9.15403 16.8245 8.38959 16.5483 7.78378 16.0426C7.81134 16.028 7.85915 16.0015 7.89009 15.9824L11.4743 13.9124C11.6577 13.8083 11.7702 13.6131 11.7691 13.4022V8.34927L13.2839 9.22396C13.3002 9.23183 13.3109 9.24758 13.3132 9.26558V13.45C13.3109 15.3108 11.804 16.8194 9.94322 16.8233ZM2.69596 13.7279C2.30053 13.045 2.15821 12.2446 2.29378 11.4678C2.32021 11.4835 2.3669 11.5122 2.40009 11.5313L5.98434 13.6013C6.16603 13.7076 6.39103 13.7076 6.57328 13.6013L10.949 11.0746V12.824C10.9501 12.842 10.9417 12.8594 10.9276 12.8706L7.30453 14.9626C5.69071 15.8918 3.62971 15.3395 2.69653 13.7279H2.69596ZM1.75265 5.90408C2.1464 5.22008 2.76796 4.69696 3.50821 4.42527C3.50821 4.45621 3.50653 4.51077 3.50653 4.54902V8.68958C3.5054 8.89996 3.6179 9.09515 3.80071 9.19921L8.1764 11.7254L6.66159 12.6001C6.6464 12.6102 6.62728 12.6119 6.6104 12.6046L2.98678 10.511C1.37634 9.57833 0.823964 7.5179 1.75209 5.90465L1.75265 5.90408ZM14.1985 8.8004L9.82284 6.27365L11.3377 5.39952C11.3528 5.3894 11.372 5.38771 11.3888 5.39502L15.0125 7.48696C16.6257 8.41902 17.1787 10.4828 16.2466 12.0961C15.8523 12.779 15.2313 13.3021 14.4916 13.5743V9.31002C14.4933 9.09965 14.3813 8.90502 14.1991 8.8004H14.1985ZM15.706 6.53127C15.6796 6.51496 15.6329 6.48683 15.5997 6.46771L12.0155 4.39771C11.8338 4.2914 11.6088 4.2914 11.4265 4.39771L7.05084 6.92446V5.17508C7.04971 5.15708 7.05815 5.13965 7.07221 5.1284L10.6953 3.03815C12.3091 2.10721 14.3723 2.66127 15.3027 4.27565C15.6959 4.9574 15.8382 5.75558 15.7049 6.53127H15.706ZM6.22734 9.64921L4.71196 8.77452C4.69565 8.76665 4.68496 8.7509 4.68271 8.7329V4.54846C4.68384 2.68546 6.19528 1.17571 8.05828 1.17683C8.84634 1.17683 9.60909 1.45358 10.2149 1.95758C10.1873 1.97221 10.1401 1.99865 10.1086 2.01777L6.52434 4.08777C6.34096 4.19183 6.22846 4.38646 6.22959 4.5974L6.22734 9.64808V9.64921ZM7.05028 7.87508L8.99934 6.74952L10.9484 7.87452V10.1251L8.99934 11.2501L7.05028 10.1251V7.87508Z",
  gemini:
    "M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z",
  xai: "M6.469 8.776L16.512 23h-4.464L2.005 8.776H6.47zm-.004 7.9l2.233 3.164L6.467 23H2l4.465-6.324zM22 2.582V23h-3.659V7.764L22 2.582zM22 1l-9.952 14.095-2.233-3.163L17.533 1H22z",
  mistral:
    "M3.428 3.4h3.429v3.428h3.429v3.429h-.002 3.431V6.828h3.427V3.4h3.43v13.714H24v3.429H13.714v-3.428h-3.428v-3.429h-3.43v3.428h3.43v3.429H0v-3.429h3.428V3.4zm10.286 13.715h3.428v-3.429h-3.427v3.429z",
  meta: META_PATH,
};

/** Mistral's five bands, top to bottom, as hard stops of one gradient. */
const MISTRAL_BANDS = ["#FFD800", "#FFAF00", "#FF8205", "#FA500F", "#E10500"];

/**
 * A model provider's mark in its own colours, drawn inline so it needs no
 * asset file. OpenAI and xAI are single-colour brands: theirs take the
 * primary text colour, black on light and white on dark.
 */
export function ProviderLogo({ id, className }: { id: ProviderLogoId; className?: string }) {
  // Gradient ids must be unique per instance and safe inside `url(#…)`.
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const d = PROVIDER_PATHS[id];
  const classes = cx("size-4 shrink-0", className);
  const box = id === "anthropic" || id === "openai" ? "0 0 18 18" : "0 0 24 24";

  if (id === "anthropic") {
    return (
      <svg aria-hidden viewBox={box} className={classes}>
        <path d={d} fill="#D97757" />
      </svg>
    );
  }
  if (id === "openai" || id === "xai") {
    return (
      <svg aria-hidden viewBox={box} className={cx(classes, "text-text-primary")}>
        <path d={d} fill="currentColor" fillRule={id === "xai" ? "evenodd" : undefined} />
      </svg>
    );
  }
  if (id === "gemini") {
    return (
      <svg aria-hidden viewBox={box} className={classes}>
        <defs>
          <linearGradient id={`${uid}-green`} gradientUnits="userSpaceOnUse" x1="7" y1="15.5" x2="11" y2="12">
            <stop stopColor="#08B962" />
            <stop offset="1" stopColor="#08B962" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${uid}-red`} gradientUnits="userSpaceOnUse" x1="8" y1="5.5" x2="11.5" y2="11">
            <stop stopColor="#F94543" />
            <stop offset="1" stopColor="#F94543" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${uid}-yellow`} gradientUnits="userSpaceOnUse" x1="3.5" y1="13.5" x2="17.5" y2="12">
            <stop stopColor="#FABC12" />
            <stop offset="0.46" stopColor="#FABC12" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={d} fill="#3186FF" />
        <path d={d} fill={`url(#${uid}-green)`} />
        <path d={d} fill={`url(#${uid}-red)`} />
        <path d={d} fill={`url(#${uid}-yellow)`} />
      </svg>
    );
  }
  if (id === "mistral") {
    return (
      <svg aria-hidden viewBox={box} className={classes}>
        <defs>
          <linearGradient id={`${uid}-bands`} gradientUnits="userSpaceOnUse" x1="0" y1="3.4" x2="0" y2="20.543">
            {MISTRAL_BANDS.flatMap((color, index) => [
              <stop key={`${color}-start`} offset={index / 5} stopColor={color} />,
              <stop key={`${color}-end`} offset={(index + 1) / 5} stopColor={color} />,
            ])}
          </linearGradient>
        </defs>
        <path d={d} fill={`url(#${uid}-bands)`} fillRule="evenodd" clipRule="evenodd" />
      </svg>
    );
  }
  return (
    <svg aria-hidden viewBox={box} className={classes}>
      <defs>
        <linearGradient id={`${uid}-blue`} gradientUnits="userSpaceOnUse" x1="0" y1="12" x2="24" y2="12">
          <stop stopColor="#0064E1" />
          <stop offset="0.5" stopColor="#0073EE" />
          <stop offset="1" stopColor="#0082FB" />
        </linearGradient>
      </defs>
      <path d={d} fill={`url(#${uid}-blue)`} fillRule="evenodd" />
    </svg>
  );
}

/** Paid (lime), Open (yellow) or Failed (rose). */
export function InvoiceStatusChip({
  status,
  variant = "bold",
}: {
  status: InvoiceStatus;
  variant?: "bold" | "caption";
}) {
  const localize = useTemplateCopy();
  const { label, color } = INVOICE_STATUS[status];
  return localize((
    <Chip variant={variant} color={color}>
      {label}
    </Chip>
  ));
}

const BRAND_ICONS = {
  visa: RiVisaFill,
  mastercard: RiMastercardFill,
  amex: RiBankCardFill,
  card: RiBankCardFill,
} satisfies Record<CardBrand, unknown>;

export function CardBrandIcon({ brand, className }: { brand: CardBrand; className?: string }) {
  const localize = useTemplateCopy();
  const Icon = BRAND_ICONS[brand];
  return localize(<Icon className={cx("shrink-0", className)} aria-hidden />);
}

/** The Visa wordmark in Visa blue (the mark's Simple Icons path, cropped to the letters). */
function VisaLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 8 24 8" aria-hidden className={cx("shrink-0", className)} fill="#1434CB" xmlns="http://www.w3.org/2000/svg">
      <path d="M9.112 8.262L5.97 15.758H3.92L2.374 9.775c-.094-.368-.175-.503-.461-.658C1.447 8.864.677 8.627 0 8.479l.046-.217h3.3a.904.904 0 01.894.764l.817 4.338 2.018-5.102zm8.033 5.049c.008-1.979-2.736-2.088-2.717-2.972.006-.269.262-.555.822-.628a3.66 3.66 0 011.913.336l.34-1.59a5.207 5.207 0 00-1.814-.333c-1.917 0-3.266 1.02-3.278 2.479-.012 1.079.963 1.68 1.698 2.04.756.367 1.01.603 1.006.931-.005.504-.602.725-1.16.734-.975.015-1.54-.263-1.992-.473l-.351 1.642c.453.208 1.289.39 2.156.398 2.037 0 3.37-1.006 3.377-2.564m5.061 2.447H24l-1.565-7.496h-1.656a.883.883 0 00-.826.55l-2.909 6.946h2.036l.405-1.12h2.488zm-2.163-2.656l1.02-2.815.588 2.815zm-8.16-4.84l-1.603 7.496H8.34l1.605-7.496z" />
    </svg>
  );
}

/** Mastercard's two discs, red over yellow, with the orange overlap. */
function MastercardLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 20" aria-hidden className={cx("shrink-0", className)} xmlns="http://www.w3.org/2000/svg">
      <circle cx="10" cy="10" r="10" fill="#EB001B" />
      <circle cx="22" cy="10" r="10" fill="#F79E1B" />
      <path d="M16 2a10 10 0 0 1 0 16 10 10 0 0 1 0-16z" fill="#FF5F00" />
    </svg>
  );
}

/** A brand name, not copy: it is never translated. */
const AMEX_LETTERS = "AMEX";

/**
 * The card's brand on a small tile. Visa, Mastercard and American Express
 * show in their own colors, so the tile stays white in both themes, the way
 * the mark sits on the card itself; an unknown brand keeps the themed tile
 * and a plain card glyph.
 */
export function CardBrandTile({
  brand,
  size = "md",
  className,
}: {
  brand: CardBrand;
  /** `sm` sits inline beside a line of text. */
  size?: "sm" | "md";
  className?: string;
}) {
  const small = size === "sm";
  const tile = cx(
    "flex shrink-0 items-center justify-center shadow-xs",
    small ? "h-5 w-7 rounded-[5px]" : "h-8 w-11 rounded-lg",
  );
  if (brand === "amex") {
    return (
      <span
        aria-hidden
        className={cx(
          tile,
          "bg-[#006FCF] leading-none font-bold tracking-[0.02em] text-white",
          small ? "text-[6px]" : "text-[9px]",
          className,
        )}
      >
        {AMEX_LETTERS}
      </span>
    );
  }
  if (brand === "card") {
    return (
      <span aria-hidden className={cx(tile, "border border-border-button-default bg-background-primary-default", className)}>
        <CardBrandIcon brand={brand} className={cx("text-foreground-icon-primary", small ? "size-4" : "size-6")} />
      </span>
    );
  }
  const isVisa = brand === "visa";
  return (
    <span aria-hidden className={cx(tile, "border border-border-button-default bg-white", className)}>
      {isVisa ? (
        <VisaLogo className={small ? "h-[6.5px] w-[19.5px]" : "h-[10px] w-[30px]"} />
      ) : (
        <MastercardLogo className={small ? "h-2.5 w-4" : "h-4 w-[26px]"} />
      )}
    </span>
  );
}
