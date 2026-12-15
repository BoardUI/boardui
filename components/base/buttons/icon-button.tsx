import type { ComponentType } from "react";
import {
  Button,
  ButtonLink,
  type ButtonLinkProps,
  type ButtonProps,
} from "@/components/base/buttons/button";

/**
 * Deprecated: icon-only buttons are part of `Button` now, in every variant
 * (primary, secondary, ghost, danger) and size (medium, small, xs):
 *
 *   <Button variant="secondary" iconOnly leadingIcon={RiEditLine} aria-label="Edit" />
 *
 * This file stays so `npx boardui add icon-button` and existing
 * `IconButton` imports keep working. It renders `Button` / `ButtonLink` in
 * icon-only mode, secondary by default, and also takes a `variant`.
 *
 * One visible change from the old standalone component: small is Button's
 * small square (32px, 8px radius, 18px icon) instead of a 10px radius and a
 * 16px icon. Medium is unchanged (36px, 10px radius, 20px icon).
 */

type IconComponent = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

type IconOnlyProps = "iconOnly" | "leadingIcon" | "trailingIcon" | "children" | "size";

/** @deprecated Use `<Button iconOnly leadingIcon={…} aria-label="…" />`. */
export interface IconButtonProps extends Omit<ButtonProps, IconOnlyProps> {
  icon: IconComponent;
  size?: "medium" | "small" | "xs";
  /** Accessible name, required since there is no visible label. */
  "aria-label": string;
}

/** @deprecated Use `<ButtonLink iconOnly leadingIcon={…} aria-label="…" />`. */
export interface IconLinkButtonProps extends Omit<ButtonLinkProps, IconOnlyProps> {
  icon: IconComponent;
  size?: "medium" | "small" | "xs";
  /** Accessible name, required since there is no visible label. */
  "aria-label": string;
}

/** @deprecated Use `<Button iconOnly leadingIcon={…} aria-label="…" />`. */
export function IconButton({ icon, variant = "secondary", ...props }: IconButtonProps) {
  return <Button {...props} variant={variant} iconOnly leadingIcon={icon} />;
}

/** @deprecated Use `<ButtonLink iconOnly leadingIcon={…} aria-label="…" />`. */
export function IconLinkButton({ icon, variant = "secondary", ...props }: IconLinkButtonProps) {
  return <ButtonLink {...props} variant={variant} iconOnly leadingIcon={icon} />;
}
