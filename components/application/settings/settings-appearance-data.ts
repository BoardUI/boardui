/**
 * Options for the settings modal's Appearance page. Copy here is translated
 * through useTemplateCopy() where the page renders it.
 *
 * Accent swatches are the lit spheres from the landing page's accent dock:
 * a radial fill (center to edge) under a reflection stack. Those fills are
 * raw comp colors, the same in both themes. Each swatch is a hue of the
 * accent engine (components/application/theme/accent.ts): picking one
 * re-tints every accent surface in the app and is remembered.
 */

import type { AccentHue } from "@/components/application/theme/accent";

export type ThemeChoice = "light" | "dark" | "system";

export const THEME_CHOICES: { id: ThemeChoice; label: string }[] = [
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
  { id: "system", label: "System" },
];

export interface AccentOption {
  /** The accent engine's hue this swatch applies. */
  id: AccentHue;
  label: string;
  /** The swatch's lit sphere: radial gradient, center then edge. */
  gloss: [center: string, edge: string];
}

export const ACCENT_OPTIONS: AccentOption[] = [
  { id: "blue", label: "Blue", gloss: ["#437EF7", "#004DE9"] },
  { id: "indigo", label: "Indigo", gloss: ["#5e66ea", "#3a3bd4"] },
  { id: "purple", label: "Purple", gloss: ["#a257f2", "#811ade"] },
  { id: "pink", label: "Pink", gloss: ["#E34798", "#D3006D"] },
  { id: "yellow", label: "Yellow", gloss: ["#e7b021", "#cd8800"] },
  { id: "lime", label: "Lime", gloss: ["#88c81c", "#6aa400"] },
  { id: "emerald", label: "Emerald", gloss: ["#55BA82", "#009040"] },
  { id: "teal", label: "Teal", gloss: ["#27b5a2", "#00957c"] },
];

export const FONT_SIZES: { id: string; label: string }[] = [
  { id: "small", label: "Small" },
  { id: "default", label: "Default" },
  { id: "large", label: "Large" },
];
