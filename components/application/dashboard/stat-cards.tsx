"use client";

import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";

import { useId, useState, type ComponentType, type PointerEvent } from "react";
import {
  RiArrowDownCircleFill,
  RiArrowUpCircleFill,
  RiBox3Line,
  RiChatSmile2Line,
  RiCoinsFill,
  RiGroupFill,
  RiGroupLine,
  RiIndeterminateCircleFill,
  RiInformationFill,
  RiRefund2Fill,
  RiShoppingBasket2Fill,
  RiShoppingBasketLine,
} from "@remixicon/react";
import { Focusable } from "react-aria-components";
import { Chip } from "@/components/base/badges/chip";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { useCountUp } from "@/hooks/use-count-up";
import { cx } from "@/utils/cx";

/**
 * Figma source: Board UI → dashboard 1 → Frame 20 (node 3731:3160) for the
 * plain cards; the footer variant follows the same inner-tile recipe as the
 * recent hires card.
 *
 * KPI stat cards in three looks:
 *
 *   plain      icon tile, label, value, delta chip — the compact dashboard row
 *   footer     tinted gradient icon tile beside the label (plus an optional
 *              info tooltip), a display-size value, and a white footer band
 *              carrying the comparison caption and a delta pill
 *   sparkline  no fill at all: one outlined strip ruled into a cell per stat,
 *              each a label, the value with its delta chip, and a small
 *              chart of `series`: a line, or with `chart="bars"` a row of
 *              thin pills. Under the pointer the chart marks a point and
 *              the value rolls to it.
 */

type IconComponent = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

export type StatCardsVariant = "plain" | "footer" | "sparkline";

/** What the sparkline variant draws: a line (default) or thin bars. */
export type StatCardsChart = "line" | "bars";

/** Tint of the footer variant's gradient icon tile. */
export type StatTone = "blue" | "orange" | "purple" | "pink" | "sky" | "emerald";

export type Stat = {
  icon: IconComponent;
  label: string;
  value: string;
  delta: string;
  deltaColor: "lime" | "rose" | "neutral";
  /** Footer variant: icon tile tint (defaults to blue). */
  tone?: StatTone;
  /** Footer variant: comparison caption in the band ("From last month"). */
  caption?: string;
  /** Footer variant: shows an info glyph with this text on hover. */
  hint?: string;
  /** Footer variant: which way the pill's arrow points, for when the
   *  direction and the colour differ (fewer open tickets is a drop and good
   *  news). Follows `deltaColor` when omitted. */
  trend?: "up" | "down";
  /** Sparkline variant: what the small chart draws, oldest first. The last
   *  point is the stat's own value. */
  series?: number[];
  /** Sparkline variant: a name per point ("Jul"), shown at the cell's top
   *  corner while that point is under the pointer. */
  seriesLabels?: string[];
  /** Sparkline variant: writes a hovered point's value. Default: grouped
   *  digits ("14,592"). */
  format?: (value: number) => string;
};

/** The last eight months, for the demo metrics' charts. */
const DEMO_MONTHS = ["May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const DEFAULT_STATS: Stat[] = [
  {
    icon: RiGroupLine,
    label: "Customers",
    value: "14,592",
    delta: "+5.3%",
    deltaColor: "lime",
    series: [11_840, 12_210, 12_480, 12_950, 13_120, 13_610, 13_858, 14_592],
    seriesLabels: DEMO_MONTHS,
  },
  {
    icon: RiBox3Line,
    label: "Unit sold",
    value: "385",
    delta: "-2.1%",
    deltaColor: "rose",
    series: [352, 371, 364, 398, 412, 388, 393, 385],
    seriesLabels: DEMO_MONTHS,
  },
  {
    icon: RiShoppingBasketLine,
    label: "Orders",
    value: "1,394",
    delta: "0.00%",
    deltaColor: "neutral",
    series: [1_288, 1_342, 1_310, 1_365, 1_401, 1_372, 1_394, 1_394],
    seriesLabels: DEMO_MONTHS,
  },
  {
    icon: RiChatSmile2Line,
    label: "Support tickets",
    value: "708",
    delta: "+12.8%",
    deltaColor: "lime",
    series: [540, 566, 601, 588, 634, 652, 628, 708],
    seriesLabels: DEMO_MONTHS,
  },
];

const DEFAULT_FOOTER_STATS: Stat[] = [
  {
    icon: RiCoinsFill,
    label: "Total revenue",
    value: "$152,313.92",
    delta: "16%",
    deltaColor: "lime",
    tone: "blue",
    hint: "Gross revenue across every channel this month, before refunds. The change is against the same days last month.",
  },
  {
    icon: RiShoppingBasket2Fill,
    label: "Total orders",
    value: "25,162",
    delta: "20%",
    deltaColor: "lime",
    tone: "orange",
    hint: "Checkouts completed this month, repeat purchases included. The change is against the same days last month.",
  },
  {
    icon: RiGroupFill,
    label: "New customers",
    value: "3,847",
    delta: "8.1%",
    deltaColor: "lime",
    tone: "purple",
    hint: "People who bought for the first time this month. The change is against the same days last month.",
  },
  {
    icon: RiRefund2Fill,
    label: "Refunds",
    value: "$4,209.44",
    delta: "2.4%",
    deltaColor: "rose",
    tone: "pink",
    hint: "Value of orders refunded this month. Down is good here, so the change reads in red when refunds rise.",
  },
];

/** Gradient stops for the footer variant's icon tile, keyed by tone. */
const TILE_TONES: Record<StatTone, string> = {
  blue: "from-blue-500 to-blue-600",
  orange: "from-orange-400 to-orange-500",
  purple: "from-purple-500 to-purple-600",
  pink: "from-pink-500 to-pink-600",
  sky: "from-sky-400 to-sky-500",
  emerald: "from-emerald-500 to-emerald-600",
};

const DELTA_STYLES: Record<
  Stat["deltaColor"],
  { icon: IconComponent; className: string; pill: string }
> = {
  lime: {
    icon: RiArrowUpCircleFill,
    className: "text-status-lime-text",
    pill: "bg-status-lime-background",
  },
  rose: {
    icon: RiArrowDownCircleFill,
    className: "text-status-rose-text",
    pill: "bg-status-rose-background",
  },
  neutral: {
    icon: RiIndeterminateCircleFill,
    className: "text-text-secondary",
    pill: "bg-background-secondary-default",
  },
};

/** Tinted pill with a direction glyph — the footer band's delta readout, in
 *  the same lime and rose the chart cards use for their trend chips. */
function DeltaPill({ delta, deltaColor, trend }: Pick<Stat, "delta" | "deltaColor" | "trend">) {
  const localize = useTemplateCopy();
  const { icon, className, pill } = DELTA_STYLES[deltaColor];
  const Icon = trend === "up" ? RiArrowUpCircleFill : trend === "down" ? RiArrowDownCircleFill : icon;
  return localize((
    <span
      className={cx(
        "flex shrink-0 items-center gap-1 rounded-full py-0.5 pe-2 ps-1",
        pill,
      )}
    >
      <Icon className={cx("size-4 shrink-0", className)} aria-hidden />
      <span className={cx("text-body-medium whitespace-nowrap tabular-nums", className)}>
        {delta}
      </span>
    </span>
  ));
}

/** Bare info glyph with a tooltip — the footer header's trailing control.
 *  Opens on hover and focus as tooltips do, and on click as well, since a
 *  glyph this small reads as a button and gets tapped. */
function StatHint({ label, hint }: { label: string; hint: string }) {
  const localize = useTemplateCopy();
  const [open, setOpen] = useState(false);
  return localize((
    <TooltipTrigger delay={200} isOpen={open} onOpenChange={setOpen}>
      <Focusable>
        <button
          type="button"
          aria-label={`About ${label}`}
          onClick={() => setOpen((isOpen) => !isOpen)}
          className="flex shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground-icon-secondary outline-none transition-colors duration-150 ease hover:text-foreground-icon-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring"
        >
          <RiInformationFill className="size-5" aria-hidden />
        </button>
      </Focusable>
      <Tooltip size="md">{hint}</Tooltip>
    </TooltipTrigger>
  ));
}

function PlainStatCard({ stat }: { stat: Stat }) {
  const localize = useTemplateCopy();
  return localize((
    <section className="flex h-[132px] min-w-0 flex-col items-start justify-between rounded-2xl bg-background-secondary-default p-4">
      <span className="flex items-center rounded-md bg-stat-card-icon-background p-1.5">
        <stat.icon className="size-5 shrink-0 text-foreground-icon-primary" aria-hidden />
      </span>
      <div className="flex w-full flex-col gap-0.5">
        <p className="w-full text-body-medium text-text-secondary">{stat.label}</p>
        <div className="flex w-full flex-wrap items-center gap-2">
          <p className="text-title-1-medium whitespace-nowrap text-text-primary">{stat.value}</p>
          <Chip variant="bold" color={stat.deltaColor}>
            {stat.delta}
          </Chip>
        </div>
      </div>
    </section>
  ));
}

function FooterStatCard({ stat }: { stat: Stat }) {
  const localize = useTemplateCopy();
  return localize((
    <section className="flex min-w-0 flex-col rounded-2xl bg-background-secondary-default p-2">
      {/* Icon tile + optional info glyph, both hanging from the same top inset */}
      <div className="flex w-full items-start justify-between gap-2.5 p-2">
        <span
          className={cx(
            "flex size-10 shrink-0 items-center justify-center rounded-2lg bg-linear-to-b",
            TILE_TONES[stat.tone ?? "blue"],
          )}
        >
          <stat.icon className="size-5 shrink-0 text-white" aria-hidden />
        </span>
        {stat.hint && <StatHint label={stat.label} hint={stat.hint} />}
      </div>

      {/* Label sits directly over the number, as on the plain cards */}
      <div className="flex flex-col gap-0.5 px-2 pt-2.5 pb-3.5">
        <p className="truncate text-body-medium text-text-secondary">{stat.label}</p>
        <p className="text-display-4-medium whitespace-nowrap text-text-primary tabular-nums">
          {stat.value}
        </p>
      </div>

      {/* Footer band: comparison caption + delta pill on an inner tile */}
      <div className="mt-auto flex w-full items-center justify-between gap-2 rounded-2lg bg-background-inner-default py-1.5 pe-1.5 ps-2.5 shadow-card">
        <p className="truncate text-body-regular text-text-secondary">
          {stat.caption ?? "From last month"}
        </p>
        <DeltaPill delta={stat.delta} deltaColor={stat.deltaColor} trend={stat.trend} />
      </div>
    </section>
  ));
}

/* -------------------------------------------------------------- sparkline */

/** The chart's box in its own units; it stretches to the cell's width. */
const SPARK_WIDTH = 100;
const SPARK_HEIGHT = 40;
/** Room above and below the line, so its stroke and the dot are never cut. */
const SPARK_INSET = 4;

const formatGrouped = (value: number) => value.toLocaleString("en-US");

/** Where each value sits in the chart's box. A flat series runs along the middle. */
function sparkPoints(series: number[]) {
  const low = Math.min(...series);
  const high = Math.max(...series);
  const step = series.length > 1 ? SPARK_WIDTH / (series.length - 1) : 0;
  return series.map((value, index) => ({
    x: index * step,
    y:
      high === low
        ? SPARK_HEIGHT / 2
        : SPARK_INSET + (1 - (value - low) / (high - low)) * (SPARK_HEIGHT - SPARK_INSET * 2),
  }));
}

/**
 * A smooth line through the points that never swings past one (a monotone
 * cubic), so a count that only ever grew is not drawn dipping on the way.
 */
function sparkLine(points: { x: number; y: number }[]) {
  const last = points.length - 1;
  if (last < 1) return "";
  const slope = points.slice(0, -1).map((point, i) => (points[i + 1].y - point.y) / (points[i + 1].x - point.x));
  const tangent = points.map((_, i) =>
    i === 0 ? slope[0] : i === last ? slope[last - 1] : slope[i - 1] * slope[i] <= 0 ? 0 : (slope[i - 1] + slope[i]) / 2,
  );
  for (let i = 0; i < last; i++) {
    if (slope[i] === 0) {
      tangent[i] = 0;
      tangent[i + 1] = 0;
      continue;
    }
    const a = tangent[i] / slope[i];
    const b = tangent[i + 1] / slope[i];
    const reach = a * a + b * b;
    if (reach > 9) {
      tangent[i] = (3 / Math.sqrt(reach)) * a * slope[i];
      tangent[i + 1] = (3 / Math.sqrt(reach)) * b * slope[i];
    }
  }
  let path = `M${points[0].x} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < last; i++) {
    const third = (points[i + 1].x - points[i].x) / 3;
    path += ` C${(points[i].x + third).toFixed(2)} ${(points[i].y + tangent[i] * third).toFixed(2)} ${(points[i + 1].x - third).toFixed(2)} ${(points[i + 1].y - tangent[i + 1] * third).toFixed(2)} ${points[i + 1].x.toFixed(2)} ${points[i + 1].y.toFixed(2)}`;
  }
  return path;
}

/**
 * The small chart: an accent line over a fade of the same colour, with a dot
 * on the latest point, or on the hovered one beside a hairline. Time runs
 * left to right in every language, as on the chart cards.
 */
function Sparkline({
  series,
  active,
  onActiveChange,
}: {
  series: number[];
  active: number | null;
  onActiveChange: (index: number | null) => void;
}) {
  const fade = useId();
  const points = sparkPoints(series);
  const line = sparkLine(points);
  const marked = points[active ?? points.length - 1];

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const share = box.width > 0 ? (event.clientX - box.left) / box.width : 0;
    onActiveChange(Math.min(series.length - 1, Math.max(0, Math.round(share * (series.length - 1)))));
  };

  return (
    <div
      aria-hidden
      dir="ltr"
      className="relative mt-auto w-full text-accent-500"
      style={{ height: SPARK_HEIGHT }}
      onPointerEnter={follow}
      onPointerMove={follow}
      onPointerLeave={() => onActiveChange(null)}
      onPointerCancel={() => onActiveChange(null)}
    >
      <svg
        viewBox={`0 0 ${SPARK_WIDTH} ${SPARK_HEIGHT}`}
        preserveAspectRatio="none"
        className="absolute inset-0 size-full overflow-visible"
      >
        <defs>
          <linearGradient id={fade} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="currentColor" stopOpacity="0.2" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${line} L${SPARK_WIDTH} ${SPARK_HEIGHT} L0 ${SPARK_HEIGHT} Z`} fill={`url(#${fade})`} />
        <path
          d={line}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {active !== null && (
        <span
          className="absolute inset-y-0 w-px -translate-x-1/2 bg-border-button-default"
          style={{ left: `${marked.x}%` }}
        />
      )}
      <span
        className="absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-current"
        style={{ left: `${marked.x}%`, top: `${(marked.y / SPARK_HEIGHT) * 100}%` }}
      />
    </div>
  );
}

/** Each bar is a 4px pill, with at least 4px before the next one. */
const SPARK_BAR = 4;
const SPARK_BAR_GAP = 4;
/** The shortest bar, as a share of the chart's height. */
const SPARK_BAR_FLOOR = 0.25;

/** How many of the latest points fit a chart this wide, a pill each. */
function sparkBarCount(width: number, points: number) {
  return Math.min(points, Math.max(1, Math.floor((width + SPARK_BAR_GAP) / (SPARK_BAR + SPARK_BAR_GAP))));
}

/**
 * The small chart as bars: one accent pill per point, as tall as its value
 * sits between the series' lowest and highest. Under the pointer one pill
 * keeps its colour and the rest step back.
 *
 * It needs no measuring. The pills are laid out newest first from the right
 * and wrap; only the first line shows, so a narrow cell draws as many of the
 * latest points as fit and spreads them edge to edge.
 */
function SparkBars({
  series,
  active,
  onActiveChange,
}: {
  series: number[];
  active: number | null;
  onActiveChange: (index: number | null) => void;
}) {
  const low = Math.min(...series);
  const high = Math.max(...series);

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const shown = sparkBarCount(box.width, series.length);
    const share = box.width > 0 ? (event.clientX - box.left) / box.width : 0;
    const place = Math.min(shown - 1, Math.max(0, Math.round(share * (shown - 1))));
    onActiveChange(series.length - shown + place);
  };

  return (
    <div
      aria-hidden
      dir="ltr"
      className="mt-auto flex w-full flex-row-reverse flex-wrap-reverse justify-between overflow-hidden text-accent-500"
      style={{ height: SPARK_HEIGHT, columnGap: SPARK_BAR_GAP }}
      onPointerEnter={follow}
      onPointerMove={follow}
      onPointerLeave={() => onActiveChange(null)}
      onPointerCancel={() => onActiveChange(null)}
    >
      {series
        .map((value, index) => (
          // A full-height slot, so the line the pills share is the chart's
          // own height and the wrapped ones fall outside it.
          <span key={index} className="flex shrink-0 items-end" style={{ width: SPARK_BAR, height: SPARK_HEIGHT }}>
            <span
              className={cx(
                "w-full rounded-full bg-current transition-opacity duration-150 ease-out",
                active !== null && active !== index && "opacity-30",
              )}
              style={{
                height: `${(high === low ? 0.5 : SPARK_BAR_FLOOR + (1 - SPARK_BAR_FLOOR) * ((value - low) / (high - low))) * 100}%`,
              }}
            />
          </span>
        ))
        .reverse()}
    </div>
  );
}

function SparklineStatCard({ stat, chart, className }: { stat: Stat; chart: StatCardsChart; className?: string }) {
  const localize = useTemplateCopy();
  const [active, setActive] = useState<number | null>(null);
  const series = stat.series ?? [];
  const latest = series[series.length - 1] ?? 0;
  const hovering = active !== null && active < series.length;
  // Rolls to the hovered point and back. At rest it shows the stat's own
  // text, which may be written in a way `format` is not ("$1.2M").
  const shown = useCountUp(hovering ? series[active] : latest);
  const resting = !hovering && shown === latest;
  const pointLabel = hovering ? stat.seriesLabels?.[active] : undefined;
  const bars = chart === "bars";

  return localize((
    // The chart keeps to the cell's foot (`mt-auto`), so a row's charts line up
    // when one cell's delta chip wraps under its value and another's does not.
    <section className={cx("flex min-w-0 flex-col gap-3 border-separator-border p-4", className)}>
      <div className="flex w-full flex-col gap-0.5">
        {/* The hovered point's name sits at the cell's top corner, across
            from the label, so the value and the chart never move for it. */}
        <div className="flex w-full items-baseline justify-between gap-2">
          <p className="min-w-0 truncate text-body-medium text-text-secondary">{stat.label}</p>
          {pointLabel && (
            <span key={pointLabel} className="shrink-0 animate-number-fade text-body-medium whitespace-nowrap text-text-tertiary">
              {pointLabel}
            </span>
          )}
        </div>
        <div className="flex w-full flex-wrap items-center gap-2">
          <p className="text-title-1-medium whitespace-nowrap text-text-primary tabular-nums">
            {resting ? stat.value : (stat.format ?? formatGrouped)(shown)}
          </p>
          {/* The change is the latest value's, so it steps out while another is read. */}
          <Chip variant="bold" color={stat.deltaColor} className={hovering ? "invisible" : undefined}>
            {stat.delta}
          </Chip>
        </div>
      </div>
      {series.length > 1 &&
        (bars ? (
          <SparkBars series={series} active={hovering ? active : null} onActiveChange={setActive} />
        ) : (
          <Sparkline series={series} active={hovering ? active : null} onActiveChange={setActive} />
        ))}
    </section>
  ));
}

export function StatCards({
  variant = "plain",
  chart = "line",
  stats,
  count,
  columns = 4,
  className,
}: {
  variant?: StatCardsVariant;
  /** Sparkline variant: draw `series` as a line (default) or as thin bars. */
  chart?: StatCardsChart;
  /** KPI cards to render; defaults to demo metrics matching the variant. */
  stats?: Stat[];
  /** How many KPI cards to render (from the start of the list). */
  count?: number;
  /** Columns at the widest breakpoint - 2 keeps the grid two-up for
   *  narrower hosts (docs previews, split layouts), 1 pins a single
   *  column at every width. */
  columns?: 1 | 2 | 4;
  className?: string;
} = {}) {
  const localize = useTemplateCopy();
  const items =
    stats ?? (variant === "footer" ? DEFAULT_FOOTER_STATS : DEFAULT_STATS);
  const shownItems = items.slice(0, count ?? items.length);

  if (variant === "sparkline") {
    return localize((
      <div
        className={cx(
          "grid w-full overflow-hidden rounded-2xl border border-border-table",
          columns === 1 ? "grid-cols-1" : "grid-cols-2",
          columns === 4 && "lg:grid-cols-4",
          className,
        )}
      >
        {shownItems.map((stat, index) => (
          <SparklineStatCard
            key={stat.label}
            stat={stat}
            chart={chart}
            // The hairlines between the cells: one above every row but the
            // first, one before every cell but a row's first.
            className={cx(
              columns === 1
                ? index > 0 && "border-t"
                : [index % 2 === 1 && "border-s", index >= 2 && "border-t"],
              columns === 4 && ["lg:border-t-0", index > 0 && "lg:border-s"],
            )}
          />
        ))}
      </div>
    ));
  }

  return localize((
    <div
      className={cx(
        "grid w-full gap-4",
        // The footer cards carry a display-size value, so they go one per
        // row on phones where the plain cards still fit two up.
        columns === 1
          ? "grid-cols-1"
          : variant === "footer"
            ? "grid-cols-1 sm:grid-cols-2"
            : "grid-cols-2",
        columns === 4 && (variant === "footer" ? "xl:grid-cols-4" : "lg:grid-cols-4"),
        className,
      )}
    >
      {shownItems.map((stat) =>
        variant === "footer" ? (
          <FooterStatCard key={stat.label} stat={stat} />
        ) : (
          <PlainStatCard key={stat.label} stat={stat} />
        ),
      )}
    </div>
  ));
}
