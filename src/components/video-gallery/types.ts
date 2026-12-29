import type { MaybeMultiLang } from "../../shared/types";
import type { SectionSpacingFields } from "../../shared/section-spacing";

export type Layout = "slider" | "circles" | "grid" | "cinema";
export type Viewer = "reels" | "stories" | "lightbox" | "inline";
export type Fit = "cover" | "contain" | "blur";
type Selection<T extends string = string> = T | Array<{ value: T; label?: string }>;

export interface VideoItem {
  gkv_src?: string;
  gkv_poster?: string;
  gkv_clip_name?: MaybeMultiLang;
  gkv_details?: MaybeMultiLang;
  gkv_product?: unknown;
  gkv_link?: string;
  gkv_cta?: MaybeMultiLang;
}

export interface VideoGalleryConfig extends SectionSpacingFields {
  gkv_layout?: Selection<Layout>;
  gkv_viewer?: Selection<Viewer>;
  gkv_order?: Selection<"focus" | "flat">;
  gkv_ring?: Selection<"plain" | "gradient" | "none">;
  gkv_columns?: Selection;
  gkv_columns_desktop?: Selection;
  gkv_ratio?: Selection;
  gkv_ratio_desktop?: Selection;
  gkv_diameter?: Selection;
  gkv_focus_width?: Selection;
  gkv_gap?: Selection;
  gkv_radius?: Selection;
  gkv_alignment?: Selection<"center" | "start">;
  gkv_captions?: Selection<"overlay" | "below" | "none">;
  gkv_play_icon?: Selection<"glass" | "solid" | "minimal" | "none">;
  gkv_products?: Selection<"badge" | "card" | "viewer" | "none">;
  gkv_product_action?: Selection<"view" | "cart">;
  gkv_cover_fit?: Selection<Fit>;
  gkv_arrows?: boolean;
  gkv_pagination?: Selection<"dots" | "line" | "none">;
  gkv_accent?: string;
  gkv_background?: string;
  gkv_foreground?: string;
  gkv_tagline?: MaybeMultiLang;
  gkv_title?: MaybeMultiLang;
  gkv_videos?: VideoItem[];
  gkv_preview?: Selection<"hover" | "auto" | "off">;
  gkv_silent?: boolean;
  gkv_fit?: Selection<"auto" | Fit>;
  gkv_speed?: Selection;
  gkv_ending?: Selection<"repeat" | "next" | "stop">;
  gkv_wrap?: boolean;
  gkv_progress?: boolean;
}

export interface Clip {
  src: string;
  poster: string;
  heading: string;
  details: string;
  product: { id: number; label: string } | null;
  link: string;
  cta: string;
}
