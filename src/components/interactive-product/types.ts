/**
 * Growth Kit — Interactive Product (المنتج التفاعلي)
 * Type definitions for the Interactive Product component configuration.
 *
 * A large product image overlaid with numbered, interactive hotspots. Selecting
 * a hotspot (or navigating via the detail card controls, swipe, or keyboard)
 * updates a side detail card with that feature's image, title and description.
 *
 * Hotspot positions are stored as plain percentages relative to the IMAGE box
 * (x = from the left edge, y = from the top edge) so they line up with the photo
 * itself and never flip with RTL text direction.
 *
 * All fields are optional; the component applies premium, RTL-first defaults.
 */

import type { SectionSpacingFields } from "../../shared/section-spacing";

/** Value coming back from a Salla `multilanguage: true` field. */
export type MaybeMultiLang =
  | string
  | { ar?: string; en?: string }
  | null
  | undefined;

/** Base colour palette preset. Individual colour overrides always win. */
export type InteractiveTheme = "light" | "dark";

/** Diameter tier for the numbered markers placed on the image. */
export type HotspotSize = "small" | "medium" | "large";

/** Aspect ratio of the image inside the detail card. */
export type DetailImageAspect = "16/9" | "4/3" | "1/1" | "3/4" | "natural";

/** Overall size tier of the detail card. "small" renders a full-bleed image header when media width is large/full. */
export type CardSize = "small" | "medium" | "large";

/** Width of the feature image inside the detail card. "full" is edge-to-edge full-bleed across all card sizes. */
export type DetailMediaWidth = "full" | "large" | "medium" | "small";

/** Alignment of the detail card content (title, description, pills). */
export type ContentAlign = "start" | "center" | "end";

/** Auto-cycle cadence (seconds) when autoplay is enabled. */
export type AutoplayDelay = "3" | "5" | "7";

/** Placement of the section header on desktop viewports. */
export type HeaderLayout = "top" | "side";

/** Card navigation style when card navigation (`show_pills`) is enabled. */
export type NavStyle = "pills" | "controls";

/** Detail card layout on mobile viewports. */
export type MobileCardLayout = "stacked" | "compact";

/** A single interactive marker + the feature it reveals. */
export interface Hotspot {
  /** Feature image shown in the detail card when this hotspot is active. */
  image?: string;
  /** Feature title shown in the detail card. */
  title?: MaybeMultiLang;
  /** Feature description shown in the detail card. */
  description?: MaybeMultiLang;
  /** Horizontal position as a percentage of the image width (0 = left, 100 = right). */
  x?: number | string;
  /** Vertical position as a percentage of the image height (0 = top, 100 = bottom). */
  y?: number | string;
}

export interface InteractiveProductConfig extends SectionSpacingFields {
  // --- Header ---
  eyebrow?: MaybeMultiLang;
  section_title?: MaybeMultiLang;
  section_subtitle?: MaybeMultiLang;

  // --- Image + hotspots ---
  product_image?: string;
  hotspots?: Hotspot[];

  // --- Layout / display ---
  header_layout?: HeaderLayout; // "top" centered above columns | "side" above detail card on desktop
  reverse_layout?: boolean; // swap image / details columns on desktop
  mobile_card_layout?: MobileCardLayout; // "stacked" vertical w/ overlap | "compact" horizontal no-overlap
  hotspot_size?: HotspotSize;
  enable_pulse?: boolean; // pulsing ring around idle markers
  show_pills?: boolean; // show card navigation (pills or modern controls bar)
  nav_style?: NavStyle; // "pills" numbered circles | "controls" counter + progress bars + arrows
  detail_image_aspect?: DetailImageAspect;
  card_size?: CardSize; // detail card size tier
  detail_media_width?: DetailMediaWidth; // feature image width ("full" = full-bleed for all card sizes)
  content_align?: ContentAlign; // alignment of card title/desc/pills
  enable_zoom?: boolean; // zoom button + lightbox modal for the detail image
  fade_stage_edges?: boolean; // soft edge mask to blend stage photo with section background
  autoplay?: boolean; // auto-advance through hotspots
  autoplay_delay?: AutoplayDelay;

  // --- Motion ---
  enable_entrance_anim?: boolean;

  // --- Colours ---
  theme?: InteractiveTheme;
  bg_color?: string;
  title_color?: string;
  subtitle_color?: string;
  accent_color?: string; // markers, pills, active states, title underline
  card_bg?: string;
  card_title_color?: string;
  card_text_color?: string;
  marker_bg?: string; // idle marker fill
}
