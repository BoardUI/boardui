"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { Meter as AriaMeter } from "react-aria-components";
import type { MeterProps as AriaMeterProps } from "react-aria-components";
import { Label } from "@/components/base/input/label";
import { ProgressTrack, type ProgressSize } from "@/components/base/progress/progress";
import { cx, sortCx } from "@/utils/cx";

/**
 * Meter — a quantity within a known range: storage used, seats taken, a
 * password's strength. Unlike ProgressBar it describes a level rather than
 * a task moving towards done, and React Aria's Meter announces it that way
 * (role="meter").
 *
 *   <Meter label="Storage" value={72} valueLabel="7.2 of 10 GB" />
 *   <Meter label="Seats" value={19} maxValue={20} tone="warning" />
 *
 * It is drawn on ProgressBar's track: the same rail, fill, and eased
 * translate when the value changes. `tone` colours the fill from semantic
 * tokens, so a meter can turn amber or red as it fills up.
 *
 * `variant="dashes"` draws the level as a row of upright pills instead of
 * one bar, and the pills rise under the pointer:
 *
 *   <Meter label="Credits" value={61} variant="dashes" />
 *
 * `onHoverValueChange` reports the level under the pointer, so a reading
 * beside the meter can follow it the way a chart's headline follows the
 * hovered bar.
 */

export type MeterTone = "accent" | "success" | "warning" | "error";

export type MeterVariant = "bar" | "dashes";

const tones = sortCx({
  accent: "text-accent-500",
  success: "text-notification-success-foreground",
  warning: "text-chart-8-active",
  error: "text-notification-error-foreground",
});

export interface MeterProps extends Omit<AriaMeterProps, "children" | "className"> {
  label?: ReactNode;
  /** Show the formatted value at the end of the label row. Default: shown with a label. */
  showValueLabel?: boolean;
  /** Helper text under the bar. */
  description?: ReactNode;
  /** Colour of the fill. Default `accent`. */
  tone?: MeterTone;
  /** One continuous bar (default), or a row of upright dashes. */
  variant?: MeterVariant;
  /** Bar thickness: 4, 6 (default), or 8px. Dash height: 12, 16 (default), or 20px. */
  size?: ProgressSize;
  /**
   * Dashes only. Called with the level of the dash under the pointer, in the
   * meter's own units, and with `null` when the pointer leaves. The last lit
   * dash reports `value` itself and the last dash `maxValue`.
   */
  onHoverValueChange?: (value: number | null) => void;
  className?: string;
}

/** Each dash is 4px thick, with at least 4px before the next one. */
const DASH = 4;
const DASH_GAP = 4;
const DASH_HEIGHTS: Record<ProgressSize, number> = { sm: 12, md: 16, lg: 20 };

/** Where the pointer sits when it is not over the track: out of every dash's reach. */
const POINTER_AWAY = "-9999";

/**
 * How far a dash rises: half as tall again right under the pointer, easing
 * to nothing 44px away. The track holds the pointer's place in `--pointer`
 * and each dash its own centre in `--dash`, both as plain pixel counts, so
 * a pointer move writes one property and CSS works out the rest.
 */
const REACH = "max(0, 1 - max(var(--pointer) - var(--dash), var(--dash) - var(--pointer)) / 44)";
const RISE = `1 calc(1 + 0.5 * ${REACH} * ${REACH})`;

/**
 * One pill and the gap after it, repeated along the track. `space` fits as
 * many whole pills as the width holds and shares what is left between them.
 * It stands in for the dashes in the server's HTML, before the width is
 * known, and lays them out exactly where the measured ones will sit.
 */
function dashMask(height: number): CSSProperties {
  const tile = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${DASH + DASH_GAP}' height='${height}'%3E%3Crect width='${DASH}' height='${height}' rx='${DASH / 2}'/%3E%3C/svg%3E")`;
  const size = `${DASH + DASH_GAP}px ${height}px`;
  return {
    maskImage: tile,
    maskSize: size,
    maskRepeat: "space no-repeat",
    WebkitMaskImage: tile,
    WebkitMaskSize: size,
    WebkitMaskRepeat: "space no-repeat",
  };
}

/**
 * The dashed track. As many 4px pills as fit, spread edge to edge, with the
 * first ones in the tone: any level above zero lights at least one, and only
 * a full meter lights the last. Under the pointer the pills rise from the
 * baseline. Laid out left to right and mirrored as a whole for RTL.
 */
function DashTrack({
  percentage,
  size,
  onHoverLevelChange,
  className,
}: {
  percentage: number;
  size: ProgressSize;
  /** The hovered dash's level as a percentage, or `null` once the pointer leaves. */
  onHoverLevelChange?: (level: number | null) => void;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mirrored = useRef(false);
  const rising = useRef(false);
  const hovered = useRef<number | null>(null);
  const [width, setWidth] = useState<number | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const level = Math.min(100, Math.max(0, percentage));
  const height = DASH_HEIGHTS[size];
  const count = width === null ? 0 : Math.max(1, Math.floor((width + DASH_GAP) / (DASH + DASH_GAP)));
  const pitch = width !== null && count > 1 ? (width - DASH) / (count - 1) : 0;
  const lit = level <= 0 ? 0 : level >= 100 ? count : Math.min(count - 1, Math.max(1, Math.round((level / 100) * count)));

  /**
   * The level a dash stands for. The lit ones share out the meter's own
   * level and the rest what is left of the range, so the last lit dash reads
   * exactly the level and the last dash exactly 100.
   */
  const levelAt = (index: number) =>
    index < lit ? ((index + 1) / lit) * level : level + ((index - lit + 1) / (count - lit)) * (100 - level);

  const report = (index: number | null) => {
    if (index === hovered.current) return;
    hovered.current = index;
    onHoverLevelChange?.(index === null ? null : levelAt(index));
  };
  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = mirrored.current ? box.right - event.clientX : event.clientX - box.left;
    // The rise is motion and waits for the reader's setting; the reading is not.
    if (rising.current) event.currentTarget.style.setProperty("--pointer", x.toFixed(1));
    if (count > 0) report(pitch > 0 ? Math.min(count - 1, Math.max(0, Math.round((x - DASH / 2) / pitch))) : 0);
  };
  const enter = (event: PointerEvent<HTMLDivElement>) => {
    rising.current = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    mirrored.current = getComputedStyle(event.currentTarget).direction === "rtl";
    follow(event);
  };
  const leave = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty("--pointer", POINTER_AWAY);
    report(null);
  };

  let dashes: ReactNode;
  if (width === null) {
    // Both layers run one gap past the track, which clips it, so the last
    // pill ends flush with the track's edge.
    const mask = dashMask(height);
    const layer = "absolute inset-y-0 left-0 w-[calc(100%+4px)]";
    dashes = (
      <span className="absolute inset-0 overflow-hidden">
        <span className={cx(layer, "bg-border-button-default")} style={mask} />
        <span className={cx(layer, "bg-current")} style={{ ...mask, clipPath: `inset(0 ${100 - level}% 0 0)` }} />
      </span>
    );
  } else {
    // Snapped to the screen's own pixels, so every pill has crisp edges.
    const ratio = window.devicePixelRatio || 1;
    dashes = Array.from({ length: count }, (_, index) => {
      const left = Math.round(index * pitch * ratio) / ratio;
      return (
        <span
          key={index}
          className={cx(
            "absolute bottom-0 origin-bottom rounded-full transition-[scale,background-color] duration-200 ease-out",
            index < lit ? "bg-current" : "bg-border-button-default",
          )}
          style={{ left, width: DASH, height, scale: RISE, "--dash": left + DASH / 2 } as CSSProperties}
        />
      );
    });
  }

  return (
    <div
      ref={ref}
      aria-hidden
      // The before reaches 8px above and below, so the pointer keeps the
      // pills up while it rides over their raised tips.
      className={cx("relative w-full before:absolute before:inset-x-0 before:-inset-y-2 rtl:-scale-x-100", className)}
      style={{ height, "--pointer": POINTER_AWAY } as CSSProperties}
      onPointerEnter={enter}
      onPointerMove={follow}
      onPointerLeave={leave}
      onPointerCancel={leave}
    >
      {dashes}
    </div>
  );
}

export function Meter({
  label,
  showValueLabel,
  description,
  tone = "accent",
  variant = "bar",
  size = "md",
  onHoverValueChange,
  className,
  ...props
}: MeterProps) {
  const showValue = showValueLabel ?? label != null;
  const { minValue = 0, maxValue = 100 } = props;
  return (
    <AriaMeter {...props} className={cx("flex w-full flex-col gap-1.5", className)}>
      {({ percentage, valueText }) => (
        <>
          {label != null || showValue ? (
            <div className="flex items-baseline justify-between gap-3">
              {label != null ? <Label className="min-w-0 truncate">{label}</Label> : <span />}
              {showValue ? (
                <span className="shrink-0 text-body-medium text-text-secondary tabular-nums">{valueText}</span>
              ) : null}
            </div>
          ) : null}
          {variant === "dashes" ? (
            <DashTrack
              percentage={percentage}
              size={size}
              className={tones[tone]}
              onHoverLevelChange={
                onHoverValueChange &&
                ((level) => onHoverValueChange(level === null ? null : minValue + (level / 100) * (maxValue - minValue)))
              }
            />
          ) : (
            <ProgressTrack percentage={percentage} size={size} className={tones[tone]} />
          )}
          {description ? <span className="text-caption-1-medium text-text-secondary">{description}</span> : null}
        </>
      )}
    </AriaMeter>
  );
}
