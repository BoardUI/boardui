"use client";

import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";

/**
 * The index and landing showcase card: preview on top, caption below, the
 * whole card a link. On its own so the starter can use it too.
 */
import { createContext, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { cx } from "@/utils/cx";

/**
 * What a `cover` card hands its preview: the card itself, to draw over the
 * whole of it, and the caption's height. `setCovered` raises the caption's
 * backdrop, a fade into the card's surface that keeps the title and
 * description readable over whatever the preview draws there.
 */
export type ShowcaseCover = {
  card: HTMLElement | null;
  captionHeight: number;
  setCovered: (covered: boolean) => void;
};

/** Set inside a card with `cover`; null everywhere else. */
export const ShowcaseCoverContext = createContext<ShowcaseCover | null>(null);

export type ShowcaseCardProps = {
  title: string;
  description: string;
  href: string;
  children: ReactNode;
  fade?: boolean;
  fadeClassName?: string;
  fadeOnHover?: "sidebar" | "dropdown";
  releaseOverflowAfter?: number;
  previewClassName?: string;
  /** Extra classes on the description, e.g. `line-clamp-none` to lift the 2-line clamp. */
  descriptionClassName?: string;
  /** Let the preview receive the pointer (hover states, dropdowns): the card
   *  link then covers only the caption block instead of the whole card. */
  interactive?: boolean;
  /** Class for the card itself — the docs index uses it to grow template cards. */
  className?: string;
  /**
   * The preview may draw over the whole card, caption included (a map that
   * opens out of its thumbnail): it reaches the card through
   * `ShowcaseCoverContext`, and the caption sits above it.
   */
  cover?: boolean;
  /** Open the link in a new tab (the starter links out to boardui.com). */
  external?: boolean;
  /**
   * A control at the end of the title line, above the card's link: the
   * bookmark on /components (docs/save-button.tsx `CardSaveButton`) and the
   * remove bookmark on Saved items. At most 32px square.
   */
  action?: ReactNode;
};

export function ShowcaseCard({
  title,
  description,
  href,
  children,
  fade = false,
  fadeClassName,
  fadeOnHover,
  releaseOverflowAfter,
  previewClassName,
  descriptionClassName,
  interactive = false,
  className,
  external = false,
  action,
  cover = false,
}: ShowcaseCardProps) {
  const localize = useTemplateCopy();
  const [card, setCard] = useState<HTMLElement | null>(null);
  const [caption, setCaption] = useState<HTMLDivElement | null>(null);
  const [captionHeight, setCaptionHeight] = useState(0);
  const [covered, setCovered] = useState(false);
  const coverValue = useMemo(() => (cover ? { card, captionHeight, setCovered } : null), [cover, card, captionHeight]);

  useEffect(() => {
    if (!cover || !caption) return;
    const observer = new ResizeObserver(() => setCaptionHeight(caption.offsetHeight));
    observer.observe(caption);
    return () => observer.disconnect();
  }, [cover, caption]);
  const overflowTimerRef = useRef<number | null>(null);
  const [overflowReleased, setOverflowReleased] = useState(false);

  useEffect(() => () => {
    if (overflowTimerRef.current !== null) window.clearTimeout(overflowTimerRef.current);
  }, []);

  const scheduleOverflowRelease = () => {
    if (releaseOverflowAfter === undefined) return;
    if (window.matchMedia("(max-width: 639px)").matches) return;
    overflowTimerRef.current = window.setTimeout(() => {
      overflowTimerRef.current = null;
      setOverflowReleased(true);
    }, releaseOverflowAfter);
  };

  const restoreOverflowClip = () => {
    if (overflowTimerRef.current !== null) {
      window.clearTimeout(overflowTimerRef.current);
      overflowTimerRef.current = null;
    }
    setOverflowReleased(false);
  };

  // `isolate`: the card's link (z-50), its bookmark and ring (z-60) stack
  // inside the card, never over fixed layers such as the cookie banner. While
  // a preview spills past the card (`releaseOverflowAfter`), the card rises
  // over its neighbours so the spill stays on top.
  return localize((
    <article
      ref={cover ? setCard : undefined}
      className={cx(
        "landing-showcase-card group/card relative isolate h-[332px] cursor-pointer overflow-hidden rounded-[28px] border border-transparent bg-background-primary-default [container-type:inline-size] dark:bg-transparent xl:h-[299px]",
        overflowReleased && "z-10",
        className,
      )}
      onMouseEnter={scheduleOverflowRelease}
      onMouseLeave={restoreOverflowClip}
    >
      <div
        className={cx(
          "group/preview relative h-[230px] w-full xl:h-[197px]",
          overflowReleased ? "overflow-visible" : "overflow-hidden",
          previewClassName,
        )}
      >
        <ShowcaseCoverContext.Provider value={coverValue}>{children}</ShowcaseCoverContext.Provider>
        {fade ? (
          <div
            aria-hidden
            className={cx(
              "pointer-events-none absolute inset-x-0 bottom-0 z-20 h-11 bg-linear-to-b from-transparent to-background-primary-default transition-opacity ease-out dark:to-background-full",
              fadeOnHover
                ? "[transition-delay:0ms] [transition-duration:120ms] sm:group-hover/card:opacity-0 sm:group-hover/card:[transition-duration:400ms]"
                : "duration-500",
              fadeOnHover === "sidebar" && "sm:group-hover/card:[transition-delay:1400ms]",
              fadeOnHover === "dropdown" && "sm:group-hover/card:[transition-delay:700ms]",
              fadeClassName,
            )}
          />
        ) : null}
      </div>
      <div
        ref={cover ? setCaption : undefined}
        className={cx("flex flex-col gap-1 px-5 pt-3 pb-5", (interactive || action || cover) && "relative")}
      >
        {cover ? (
          // The backdrop: the card's surface under the caption, fading in
          // over the 64px above it, raised while the preview covers the card.
          // It and the text sit over the preview's stage (z-10) by their own
          // z-index, not the caption's: a z-index there would make the caption
          // a stacking context and sink the action under the card's link.
          <div
            aria-hidden
            className={cx(
              "pointer-events-none absolute inset-x-0 -top-16 bottom-0 z-20 flex flex-col transition-opacity duration-500 ease-out",
              covered ? "opacity-100" : "opacity-0",
            )}
          >
            <div className="h-16 shrink-0 bg-linear-to-b from-transparent to-background-primary-default dark:to-background-full" />
            <div className="flex-1 bg-background-primary-default dark:bg-background-full" />
          </div>
        ) : null}
        <h3 className={cx("text-headline-medium text-text-primary", action && "pe-8", cover && "relative z-20")}>{title}</h3>
        <p className={cx("line-clamp-2 text-headline-regular text-pretty text-text-secondary", cover && "relative z-20", descriptionClassName)}>
          {description}
        </p>
        {/* Centred on the title's line: 8px down, 12px in, so its 18px icon ends where the text does. */}
        {action ? <div className="absolute top-2 end-3 z-[60] flex">{action}</div> : null}
        {interactive && (
          <CardLink
            href={href}
            external={external}
            aria-label={`View ${title}`}
            className="absolute inset-0 z-50 rounded-b-[25px] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus-ring"
          >
            <span className="sr-only">View {title}</span>
          </CardLink>
        )}
      </div>
      {!interactive && (
        <CardLink
          href={href}
          external={external}
          aria-label={`View ${title}`}
          className="absolute inset-0 z-50 rounded-[25px] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus-ring"
        >
          <span className="sr-only">View {title}</span>
        </CardLink>
      )}
    </article>
  ));
}

/** Next's Link for the site, a plain anchor in a new tab when linking out. */
function CardLink({
  href,
  external,
  className,
  children,
  ...props
}: {
  href: string;
  external: boolean;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
}) {
  const localize = useTemplateCopy();
  if (external) {
    return localize((
      <a href={href} target="_blank" rel="noreferrer" className={className} {...props}>
        {children}
      </a>
    ));
  }
  return localize((
    <Link href={href} prefetch={false} className={className} {...props}>
      {children}
    </Link>
  ));
}
