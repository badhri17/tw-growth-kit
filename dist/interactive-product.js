import { LitElement as N, css as j, html as n, nothing as d } from "lit";
import { property as P, state as z } from "lit/decorators.js";
function R(s, e) {
  if (typeof s == "string") return s;
  if (!s || typeof s != "object") return "";
  const t = s[e] || s.ar || s.en || "";
  return typeof t == "string" ? t.trim() : "";
}
function B() {
  return (document.documentElement.lang || "ar").toLowerCase().startsWith("en") ? "en" : "ar";
}
function I(s) {
  return s.replace(/[٠-٩]/g, (e) => String(e.charCodeAt(0) - 1632)).replace(/[۰-۹]/g, (e) => String(e.charCodeAt(0) - 1776));
}
class V extends N {
  /**
   * Twilight transform injects `Component.registerSallaComponent(...)`.
   * Statics inherit, so `this` is the concrete component. The polling
   * fallback handles preview contexts where `Salla` loads after the
   * component file executes.
   */
  static registerSallaComponent(e) {
    const t = String(e || "").trim(), i = t.toLowerCase().replace(/[^a-z0-9._-]/g, "-"), a = i.includes("-") ? i : `salla-${i || "component"}`, r = () => `${a}-${Math.random().toString(36).substring(2, 8)}`, o = () => {
      var l;
      const c = (l = window.Salla) == null ? void 0 : l.bundles;
      return c && typeof c.registerComponent == "function" ? (c.registerComponent(t, {
        component: this,
        dynamicTagName: r()
      }), !0) : !1;
    };
    if (o()) return;
    const p = window.setInterval(() => {
      o() && window.clearInterval(p);
    }, 100);
    window.setTimeout(() => window.clearInterval(p), 5e3);
  }
  /** Resolved document language. */
  _lang() {
    return B();
  }
  /** Pull the store-language string out of a Salla multilanguage value. */
  localizedString(e) {
    return R(e, this._lang());
  }
  /** Dropdown-list values from settings may come as [{ label, value }]. */
  _pickValue(e, t) {
    if (typeof e == "string" && e) return e;
    if (Array.isArray(e) && e.length > 0) {
      const i = e[0];
      if (i && typeof i.value == "string" && i.value)
        return i.value;
    }
    return t;
  }
  /** See module-level toLatinDigits; exposed for subclasses. */
  _toLatinDigits(e) {
    return I(e);
  }
  /** Coerce a config number that may arrive as a string (Arabic-Indic
      digits included) or as a [{ value }] dropdown selection. */
  _num(e, t) {
    if (typeof e == "number" && !Number.isNaN(e)) return e;
    if (typeof e == "string" && e.trim() !== "") {
      const i = Number(I(e.trim()));
      if (!Number.isNaN(i)) return i;
    }
    if (Array.isArray(e) && e.length > 0) {
      const i = e[0];
      if ((i == null ? void 0 : i.value) !== void 0) return this._num(i.value, t);
    }
    return t;
  }
}
const x = {
  none: 0,
  xs: 12,
  sm: 24,
  md: 40,
  lg: 56,
  xl: 72
}, w = {
  none: 0,
  xs: 20,
  sm: 32,
  md: 64,
  lg: 96,
  xl: 128
};
function F(s, e, t = "md", i = "md") {
  const a = e(s == null ? void 0 : s.space_top, t), r = e(s == null ? void 0 : s.space_bottom, i), o = x[a] ?? x.md, p = x[r] ?? x.md, c = w[a] ?? w.md, l = w[r] ?? w.md;
  return [
    `--sp-top-m:${o}px`,
    `--sp-bot-m:${p}px`,
    `--sp-top-d:${c}px`,
    `--sp-bot-d:${l}px`
  ];
}
const Y = j`
  :host {
    display: block;
    font-family: inherit;
    direction: inherit;
    /* Size containment: the host takes its width from its container, never from
       its contents — so the image/card row can't force an ancestor grid item
       (e.g. Salla's component card) wider than the viewport. Height still grows
       with content. See the grid-blowout note in the bundle. */
    container-type: inline-size;
    min-width: 0;
    max-width: 100%;

    /* --- Light palette (default) --- */
    --ip-bg: #f5f5f5;
    --ip-title: #14181f;
    --ip-subtitle: #5b6573;
    --ip-accent: #d95e16;
    --ip-card-bg: #ffffff;
    --ip-card-border: rgba(20, 24, 31, 0.08);
    --ip-card-shadow: 0 18px 50px rgba(20, 24, 31, 0.08);
    --ip-card-title: #14181f;
    --ip-card-text: #5b6573;
    --ip-marker-bg: rgba(255, 255, 255, 0.92);
    /* Idle marker digits stay neutral like the card's nav pills — the accent
       is reserved for the ring and the hover/active fill. */
    --ip-marker-text: var(--ip-card-text);
    --ip-stage-shadow: none;

    --ip-pad-x: clamp(1rem, 4vw, 2.5rem);
    --ip-radius: 20px;
    --ip-detail-aspect: 4 / 3;
    --ip-ease: cubic-bezier(0.22, 1, 0.36, 1);
  }

  :host([hidden]) {
    display: none;
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  /* ============================================================
     THEME: dark
     ============================================================ */
  .ip[data-theme="dark"] {
    --ip-bg: #0b0b0c;
    --ip-title: #f5f5f5;
    --ip-subtitle: #a0a6ad;
    --ip-card-bg: #161618;
    --ip-card-border: rgba(255, 255, 255, 0.08);
    --ip-card-shadow: 0 20px 60px rgba(0, 0, 0, 0.45);
    --ip-card-title: #f5f5f5;
    --ip-card-text: #a0a6ad;
    --ip-marker-bg: rgba(10, 10, 12, 0.72);
    --ip-marker-text: #ffffff;
    --ip-stage-shadow: 0 24px 70px rgba(0, 0, 0, 0.5);
  }

  /* ============================================================
     SECTION + SHELL + HEADER
     ============================================================ */
  .ip {
    width: 100%;
    max-width: 100%;
    min-width: 0;
    background: var(--ip-bg);
    color: var(--ip-title);
    /* Vertical space is the merchant's, via shared tiers; the horizontal
       padding stays the section's own. See src/shared/section-spacing.ts. */
    padding-inline: var(--ip-pad-x);
    padding-block: var(--sp-top-m) var(--sp-bot-m);
    overflow: hidden;
  }

  .ip-shell {
    max-width: 1280px;
    margin-inline: auto;
  }

  .ip-header {
    max-width: 720px;
    margin: 0 auto clamp(1.5rem, 4vw, 2.75rem);
    text-align: center;
  }

  .ip-eyebrow {
    margin: 0 0 0.5rem;
    color: var(--ip-accent);
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 1.5px;
    text-transform: uppercase;
  }

  .ip-title {
    position: relative;
    display: inline-block;
    margin: 0;
    color: var(--ip-title);
    font-size: clamp(1.5rem, 4.5vw, 2.4rem);
    font-weight: 800;
    line-height: 1.25;
    letter-spacing: -0.01em;
  }
  .ip-title::after {
    content: "";
    position: absolute;
    bottom: -10px;
    left: 50%;
    transform: translateX(-50%);
    width: 76px;
    height: 3px;
    border-radius: 2px;
    background: linear-gradient(
      90deg,
      transparent,
      var(--ip-accent),
      transparent
    );
  }

  .ip-subtitle {
    margin: 1.35rem auto 0;
    max-width: 540px;
    color: var(--ip-subtitle);
    font-size: clamp(0.95rem, 2vw, 1.08rem);
    line-height: 1.7;
  }

  /* Side-header style keeps a cleaner editorial header without the bottom underline. */
  .ip[data-header-layout="side"] .ip-title::after {
    display: none;
  }
  .ip[data-header-layout="side"] .ip-subtitle {
    margin-top: 0.55rem;
  }

  .ip-empty {
    margin: 0;
    text-align: center;
    color: var(--ip-subtitle);
    padding: 3rem 1rem;
    font-size: 0.98rem;
  }

  /* ============================================================
     CONTENT LAYOUT (mobile: stacked → desktop: row / side-header grid)
     ============================================================ */
  .ip-content {
    display: flex;
    flex-direction: column;
    /* Mobile stacked: zero base gap — the card is then pulled up under the
       product (see .ip-details margin-top) to create the overlap. */
    gap: 0;
    align-items: stretch;
  }

  /* Compact mobile layout separates the stage and card cleanly with no overlap. */
  .ip[data-mobile-card="compact"] .ip-content {
    gap: 1rem;
  }

  @media (min-width: 768px) {
    .ip-content {
      flex-direction: row;
      align-items: flex-start;
      gap: clamp(2rem, 4vw, 3.5rem);
    }
    .ip-content[data-reverse="on"] {
      flex-direction: row-reverse;
    }

    /* Side-header desktop layout: stage spans full height on one side, header
       sits directly above the detail card on the opposite side. */
    .ip[data-header-layout="side"] .ip-shell {
      --ip-side-col: clamp(340px, 34vw, 450px);
      display: grid;
      grid-template-columns: minmax(0, 1.2fr) var(--ip-side-col);
      grid-template-rows: 1fr auto auto 1fr;
      column-gap: clamp(2rem, 4.5vw, 4.5rem);
      align-items: center;
    }
    .ip[data-header-layout="side"][data-card-size="small"] .ip-shell {
      --ip-side-col: clamp(300px, 28vw, 360px);
    }
    .ip[data-header-layout="side"][data-card-size="large"] .ip-shell {
      --ip-side-col: clamp(400px, 40vw, 540px);
    }
    .ip[data-header-layout="side"][data-reverse="on"] .ip-shell {
      grid-template-columns: var(--ip-side-col) minmax(0, 1.2fr);
    }

    .ip[data-header-layout="side"] .ip-content {
      display: contents;
    }
    .ip[data-header-layout="side"] .ip-stage-wrap {
      grid-column: 1;
      grid-row: 1 / 5;
      align-self: center;
    }
    .ip[data-header-layout="side"] .ip-header {
      grid-column: 2;
      grid-row: 2;
      max-width: none;
      width: 100%;
      margin: 0 0 clamp(1.25rem, 2.5vw, 1.85rem);
      text-align: start;
    }
    .ip[data-header-layout="side"] .ip-eyebrow {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      color: var(--ip-subtitle);
      letter-spacing: 2.2px;
      margin-bottom: 0.55rem;
    }
    .ip[data-header-layout="side"] .ip-eyebrow::before {
      content: "";
      flex: 0 0 auto;
      width: 26px;
      height: 3px;
      border-radius: 3px;
      background: var(--ip-accent);
    }
    .ip[data-header-layout="side"] .ip-title {
      display: block;
      font-size: clamp(1.9rem, 3.2vw, 2.9rem);
      line-height: 1.28;
    }
    .ip[data-header-layout="side"] .ip-subtitle {
      margin: 0.5rem 0 0;
      max-width: none;
    }
    .ip[data-header-layout="side"] .ip-details {
      grid-column: 2;
      grid-row: 3;
      position: relative;
      top: 0;
      width: 100%;
      max-width: none;
      align-self: start;
    }
    /* Reversed side-header swaps columns cleanly. */
    .ip[data-header-layout="side"][data-reverse="on"] .ip-stage-wrap {
      grid-column: 2;
    }
    .ip[data-header-layout="side"][data-reverse="on"] .ip-header,
    .ip[data-header-layout="side"][data-reverse="on"] .ip-details {
      grid-column: 1;
    }
  }

  /* ============================================================
     STAGE (image + hotspots)
     ============================================================ */
  .ip-stage-wrap {
    width: 100%;
    display: flex;
    justify-content: center;
    /* Mobile: the product overlaps the top of the card below it, so it must
       paint ON TOP of the card (which comes later in the DOM). */
    position: relative;
    z-index: 2;
  }

  @media (min-width: 768px) {
    .ip-stage-wrap {
      flex: 1.25;
      min-width: 0;
    }
  }

  .ip-stage {
    position: relative;
    width: 100%;
    max-width: 820px;
    border-radius: var(--ip-radius);
    /* The marker diameter; bumped on desktop + by the size tier below. */
    --ip-hs: 34px;
    box-shadow: var(--ip-stage-shadow);
    line-height: 0; /* kill descender gap under the inline image */
    touch-action: pan-y;
  }

  .ip[data-hs="small"] .ip-stage {
    --ip-hs: 28px;
  }
  .ip[data-hs="large"] .ip-stage {
    --ip-hs: 40px;
  }
  @media (min-width: 768px) {
    .ip-stage {
      --ip-hs: 40px;
    }
    .ip[data-hs="small"] .ip-stage {
      --ip-hs: 34px;
    }
    .ip[data-hs="large"] .ip-stage {
      --ip-hs: 48px;
    }
  }

  .ip-img {
    display: block;
    width: 100%;
    height: auto;
    border-radius: var(--ip-radius);
    user-select: none;
    -webkit-user-drag: none;
  }

  /* Soft edge mask for product photos whose background closely matches the section. */
  .ip[data-fade-edges="on"] .ip-stage {
    box-shadow: none;
  }
  .ip[data-fade-edges="on"] .ip-img {
    border-radius: 0;
    -webkit-mask-image: linear-gradient(
        90deg,
        transparent,
        #000 10%,
        #000 90%,
        transparent
      ),
      linear-gradient(180deg, transparent, #000 2%, #000 98%, transparent);
    -webkit-mask-composite: source-in;
    mask-image: linear-gradient(
        90deg,
        transparent,
        #000 10%,
        #000 90%,
        transparent
      ),
      linear-gradient(180deg, transparent, #000 2%, #000 98%, transparent);
    mask-composite: intersect;
  }

  .ip-stage-empty {
    aspect-ratio: 4 / 3;
    border: 2px dashed var(--ip-card-border);
    border-radius: var(--ip-radius);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--ip-subtitle);
    font-size: 0.9rem;
    line-height: 1.5;
    text-align: center;
    padding: 1rem;
  }

  /* --- Hotspot marker --- */
  .ip-hotspot {
    position: absolute;
    /* left/top set inline; physical props -> independent of RTL/LTR. */
    transform: translate(-50%, -50%);
    width: var(--ip-hs);
    height: var(--ip-hs);
    margin: 0;
    padding: 0;
    border-radius: 50%;
    border: 2px solid var(--ip-accent);
    background: var(--ip-marker-bg);
    color: var(--ip-marker-text);
    font: inherit;
    font-size: calc(var(--ip-hs) * 0.42);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    z-index: 2;
    -webkit-backdrop-filter: blur(2px);
    backdrop-filter: blur(2px);
    transition: transform 0.25s var(--ip-ease), background 0.25s var(--ip-ease),
      color 0.25s var(--ip-ease), box-shadow 0.25s var(--ip-ease);
  }
  .ip-hotspot:hover {
    background: var(--ip-accent);
    color: #fff;
    transform: translate(-50%, -50%) scale(1.12);
    z-index: 3;
  }
  .ip-hotspot:focus-visible {
    outline: none;
    box-shadow: 0 0 0 4px color-mix(in srgb, var(--ip-accent) 35%, transparent);
  }
  .ip-hotspot[data-active="true"] {
    background: var(--ip-accent);
    color: #fff;
    box-shadow: 0 0 0 4px color-mix(in srgb, var(--ip-accent) 22%, transparent),
      0 8px 22px color-mix(in srgb, var(--ip-accent) 45%, transparent);
    z-index: 4;
  }

  /* Pulsing ring around idle markers (opt-in). */
  .ip-hotspot::before {
    content: "";
    position: absolute;
    inset: -2px;
    border-radius: 50%;
    border: 2px solid var(--ip-accent);
    opacity: 0;
    pointer-events: none;
  }
  .ip[data-pulse="on"] .ip-hotspot:not([data-active="true"])::before {
    animation: ip-pulse 2.4s var(--ip-ease) infinite;
  }
  /* Stop compositing the infinite pulse once the section scrolls away. Must
     out-specify (and follow) the shorthand above — the animation shorthand
     resets animation-play-state to running. */
  :host([out-of-view]) .ip[data-pulse="on"] .ip-hotspot::before {
    animation-play-state: paused;
  }

  @keyframes ip-pulse {
    0% {
      transform: scale(1);
      opacity: 0.7;
    }
    70% {
      opacity: 0;
    }
    100% {
      transform: scale(1.9);
      opacity: 0;
    }
  }

  /* ============================================================
     DETAIL CARD
     ============================================================ */
  .ip-details {
    /* Size-tier-driven: padding + desktop max-width. "medium" = base. */
    --ip-card-pad: clamp(1.25rem, 4vw, 1.75rem);
    /* Mobile stacked only: the product image overlaps the top of the card. The
       card is pulled up under the product (margin-top), then its content is
       padded down so it clears the overlapping image. Both neutralised on
       desktop and in compact mobile layout. */
    --ip-overlap: clamp(2rem, 9vw, 3.25rem);
    --ip-card-pad-top: calc(var(--ip-card-pad) + var(--ip-overlap));
    --ip-card-max: 430px;
    /* Feature-image width inside the card; "large" is inset (88%), "full" is edge-to-edge. */
    --ip-media-width: 88%;
    width: 100%;
    /* Below the product, which overlaps it from above. */
    position: relative;
    z-index: 1;
    background: var(--ip-card-bg);
    border: 1px solid var(--ip-card-border);
    border-radius: var(--ip-radius);
    box-shadow: var(--ip-card-shadow);
    margin-top: calc(-1 * var(--ip-overlap));
    padding: var(--ip-card-pad);
    padding-top: var(--ip-card-pad-top);
    touch-action: pan-y;
  }

  /* Clip full-bleed header media cleanly to the card's rounded corners. */
  .ip[data-card-size="small"] .ip-details,
  .ip[data-media-width="full"] .ip-details {
    overflow: hidden;
  }

  /* Card size tiers (mobile values; desktop refined below). */
  .ip[data-card-size="small"] .ip-details {
    --ip-card-pad: clamp(0.85rem, 3vw, 1.1rem);
    --ip-card-max: 340px;
  }
  .ip[data-card-size="large"] .ip-details {
    --ip-card-pad: clamp(1.5rem, 5vw, 2.25rem);
    --ip-card-max: 540px;
  }

  /* Feature-image width tiers (apply on every screen). */
  .ip[data-media-width="medium"] .ip-details {
    --ip-media-width: 70%;
  }
  .ip[data-media-width="small"] .ip-details {
    --ip-media-width: 50%;
  }

  .ip-detail-media {
    position: relative;
    width: 100%;
    /* Capped by the chosen feature-image width; a narrowed image is always
       horizontally centered inside the card, regardless of content alignment. */
    max-width: var(--ip-media-width);
    margin-inline: auto;
    aspect-ratio: var(--ip-detail-aspect);
    margin-bottom: 1.25rem;
    border-radius: calc(var(--ip-radius) - 6px);
    overflow: hidden;
    background: color-mix(in srgb, var(--ip-card-text) 8%, transparent);
  }
  .ip-detail-media[data-aspect="natural"] {
    aspect-ratio: auto;
  }
  .ip-detail-media[data-aspect="natural"] .ip-detail-img {
    height: auto;
  }
  .ip-detail-media[data-empty="true"] {
    display: none;
  }

  .ip-detail-img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    user-select: none;
    -webkit-user-drag: none;
  }

  /* Full-bleed feature media: sits flush on the top & sides of the card.
     Applies whenever media-width="full" (any card size), and also preserves
     legacy small-card + large-media behaviour. */
  .ip[data-media-width="full"] .ip-detail-media,
  .ip[data-card-size="small"][data-media-width="large"] .ip-detail-media {
    width: auto;
    max-width: none;
    /* Cancel only the normal padding (not mobile overlap) so the full-bleed
       header begins cleanly at the top edge (or below mobile overlap). */
    margin-top: calc(-1 * var(--ip-card-pad));
    margin-inline: calc(-1 * var(--ip-card-pad));
    margin-bottom: var(--ip-card-pad);
    border-radius: 0;
  }

  /* ------------------------------------------------------------
     Compact horizontal mobile card (< 768px only)
     ------------------------------------------------------------ */
  .ip[data-mobile-card="compact"] .ip-details {
    margin-top: 0;
    padding: 0.9rem;
    display: grid;
    grid-template-columns: clamp(86px, 26vw, 132px) minmax(0, 1fr);
    grid-template-rows: auto auto auto;
    column-gap: 0.95rem;
    align-items: center;
  }
  .ip[data-mobile-card="compact"] .ip-details[data-has-media="false"] {
    grid-template-columns: minmax(0, 1fr);
  }
  .ip[data-mobile-card="compact"] .ip-detail-media {
    grid-column: 1;
    grid-row: 1 / 3;
    width: 100%;
    max-width: none;
    aspect-ratio: 1 / 1;
    margin: 0;
    border-radius: calc(var(--ip-radius) - 7px);
  }
  .ip[data-mobile-card="compact"] .ip-detail-media[data-aspect="natural"] .ip-detail-img {
    height: 100%;
  }
  .ip[data-mobile-card="compact"] .ip-detail-title,
  .ip[data-mobile-card="compact"] .ip-detail-desc {
    grid-column: 2;
  }
  .ip[data-mobile-card="compact"] .ip-details[data-has-media="false"] .ip-detail-title,
  .ip[data-mobile-card="compact"] .ip-details[data-has-media="false"] .ip-detail-desc {
    grid-column: 1;
  }
  .ip[data-mobile-card="compact"] .ip-detail-title {
    align-self: end;
    font-size: clamp(0.95rem, 4vw, 1.15rem);
    margin: 0 0 0.25rem;
    line-height: 1.4;
  }
  .ip[data-mobile-card="compact"] .ip-detail-desc {
    align-self: start;
    font-size: clamp(0.8rem, 3.2vw, 0.9rem);
    line-height: 1.65;
    min-height: 0;
  }
  .ip[data-mobile-card="compact"] .ip-pills,
  .ip[data-mobile-card="compact"] .ip-controls {
    grid-column: 1 / -1;
    margin-top: 0.9rem;
  }

  /* Restore normal vertical card layout on desktop (>= 768px). */
  @media (min-width: 768px) {
    .ip-details {
      --ip-card-pad: clamp(1.5rem, 2.4vw, 2.25rem);
      flex: 0.85;
      max-width: var(--ip-card-max);
      position: sticky;
      top: 32px;
      align-self: flex-start;
      /* No overlap on desktop: card sits beside the image with uniform padding. */
      margin-top: 0;
      padding: var(--ip-card-pad);
    }
    .ip[data-card-size="small"] .ip-details {
      --ip-card-pad: clamp(1rem, 1.6vw, 1.35rem);
    }
    .ip[data-card-size="large"] .ip-details {
      --ip-card-pad: clamp(1.75rem, 2.8vw, 2.6rem);
    }

    /* Reset compact mobile overrides on desktop. */
    .ip[data-mobile-card="compact"] .ip-details {
      display: block;
      padding: var(--ip-card-pad);
    }
    .ip[data-mobile-card="compact"] .ip-detail-media {
      width: 100%;
      max-width: var(--ip-media-width);
      aspect-ratio: var(--ip-detail-aspect);
      margin-inline: auto;
      margin-bottom: 1.25rem;
      border-radius: calc(var(--ip-radius) - 6px);
    }
    .ip[data-mobile-card="compact"] .ip-detail-media[data-aspect="natural"] {
      aspect-ratio: auto;
    }
    .ip[data-mobile-card="compact"] .ip-detail-media[data-aspect="natural"] .ip-detail-img {
      height: auto;
    }
    .ip[data-mobile-card="compact"][data-media-width="full"] .ip-detail-media,
    .ip[data-mobile-card="compact"][data-card-size="small"][data-media-width="large"] .ip-detail-media {
      width: auto;
      max-width: none;
      margin-top: calc(-1 * var(--ip-card-pad));
      margin-inline: calc(-1 * var(--ip-card-pad));
      margin-bottom: var(--ip-card-pad);
      border-radius: 0;
    }
    .ip[data-mobile-card="compact"] .ip-detail-title {
      font-size: clamp(1.15rem, 2.6vw, 1.45rem);
      margin: 0 0 0.7rem;
      line-height: 1.4;
    }
    .ip[data-mobile-card="compact"][data-card-size="small"] .ip-detail-title {
      font-size: clamp(1.05rem, 2.2vw, 1.22rem);
      margin-bottom: 0.5rem;
    }
    .ip[data-mobile-card="compact"][data-card-size="large"] .ip-detail-title {
      font-size: clamp(1.3rem, 3vw, 1.7rem);
    }
    .ip[data-mobile-card="compact"] .ip-detail-desc {
      font-size: clamp(0.95rem, 1.8vw, 1.02rem);
      line-height: 1.85;
      min-height: 3.6em;
    }
    .ip[data-mobile-card="compact"][data-card-size="small"] .ip-detail-desc {
      font-size: clamp(0.9rem, 1.6vw, 0.96rem);
      line-height: 1.7;
    }
    .ip[data-mobile-card="compact"][data-card-size="large"] .ip-detail-desc {
      font-size: clamp(1rem, 2vw, 1.12rem);
    }
    .ip[data-mobile-card="compact"] .ip-pills,
    .ip[data-mobile-card="compact"] .ip-controls {
      margin-top: 1.5rem;
    }
  }

  /* ------------------------------------------------------------
     Zoom trigger button on detail media
     ------------------------------------------------------------ */
  .ip-zoom-btn {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    padding: 0.65rem;
    border: 0;
    background: transparent;
    cursor: zoom-in;
    display: flex;
    align-items: flex-end;
    justify-content: flex-end;
    border-radius: inherit;
  }
  .ip-zoom-btn:focus-visible {
    outline: 3px solid var(--ip-accent);
    outline-offset: -3px;
  }
  .ip-zoom-icon {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: rgba(16, 18, 22, 0.48);
    border: 1px solid rgba(255, 255, 255, 0.36);
    color: #fff;
    display: grid;
    place-items: center;
    -webkit-backdrop-filter: blur(8px);
    backdrop-filter: blur(8px);
    transition: background 0.2s var(--ip-ease), transform 0.2s var(--ip-ease);
  }
  .ip-zoom-btn:hover .ip-zoom-icon {
    background: rgba(16, 18, 22, 0.78);
    transform: scale(1.06);
  }
  .ip-zoom-icon svg {
    width: 15px;
    height: 15px;
    display: block;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.9;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .ip[data-mobile-card="compact"] .ip-zoom-btn {
    padding: 0.35rem;
  }
  .ip[data-mobile-card="compact"] .ip-zoom-icon {
    width: 26px;
    height: 26px;
  }
  .ip[data-mobile-card="compact"] .ip-zoom-icon svg {
    width: 13px;
    height: 13px;
  }
  @media (min-width: 768px) {
    .ip[data-mobile-card="compact"] .ip-zoom-btn {
      padding: 0.8rem;
    }
    .ip[data-mobile-card="compact"] .ip-zoom-icon {
      width: 34px;
      height: 34px;
    }
    .ip[data-mobile-card="compact"] .ip-zoom-icon svg {
      width: 16px;
      height: 16px;
    }
  }

  /* ------------------------------------------------------------
     Content alignment (title, description, pills)
     ------------------------------------------------------------ */
  .ip[data-content-align="center"] .ip-details {
    text-align: center;
  }
  .ip[data-content-align="end"] .ip-details {
    text-align: end;
  }
  /* The feature image stays centered for every alignment; only the text and
     nav pills follow [data-content-align]. */
  .ip[data-content-align="center"] .ip-pills {
    justify-content: center;
  }
  .ip[data-content-align="end"] .ip-pills {
    justify-content: flex-end;
  }

  .ip-detail-title {
    margin: 0 0 0.7rem;
    color: var(--ip-card-title);
    font-size: clamp(1.15rem, 2.6vw, 1.45rem);
    font-weight: 700;
    line-height: 1.4;
  }

  .ip-detail-desc {
    margin: 0;
    color: var(--ip-card-text);
    font-size: clamp(0.95rem, 1.8vw, 1.02rem);
    line-height: 1.85;
  }
  @media (min-width: 768px) {
    /* Stabilize card height across descriptions of varying length. */
    .ip-detail-desc {
      min-height: 3.6em;
    }
  }

  /* Type scale per card size. */
  .ip[data-card-size="small"] .ip-detail-title {
    font-size: clamp(1.05rem, 2.2vw, 1.22rem);
    margin-bottom: 0.5rem;
  }
  .ip[data-card-size="small"] .ip-detail-desc {
    font-size: clamp(0.9rem, 1.6vw, 0.96rem);
    line-height: 1.7;
  }
  .ip[data-card-size="large"] .ip-detail-title {
    font-size: clamp(1.3rem, 3vw, 1.7rem);
  }
  .ip[data-card-size="large"] .ip-detail-desc {
    font-size: clamp(1rem, 2vw, 1.12rem);
  }

  /* Smooth focus-in on image, cross-fade on text when selection changes. */
  .ip-detail-img.is-enter {
    animation: ip-focus-in 0.42s var(--ip-ease) both;
  }
  @keyframes ip-focus-in {
    from {
      opacity: 0.45;
      transform: scale(1.03);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }
  .ip-detail-title.is-enter,
  .ip-detail-desc.is-enter {
    animation: ip-detail-in 0.38s var(--ip-ease) both;
  }
  @keyframes ip-detail-in {
    from {
      opacity: 0;
      transform: translateY(7px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  /* --- Nav pills (classic numbered circles) --- */
  .ip-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.55rem;
    margin-top: 1.5rem;
  }
  .ip-pill {
    width: 38px;
    height: 38px;
    margin: 0;
    padding: 0;
    border-radius: 50%;
    border: 2px solid color-mix(in srgb, var(--ip-accent) 32%, transparent);
    background: transparent;
    color: var(--ip-card-text);
    font: inherit;
    font-size: 0.85rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background 0.2s var(--ip-ease), color 0.2s var(--ip-ease),
      border-color 0.2s var(--ip-ease);
  }
  .ip-pill:hover {
    border-color: var(--ip-accent);
    color: var(--ip-accent);
  }
  .ip-pill:focus-visible {
    outline: none;
    box-shadow: 0 0 0 4px color-mix(in srgb, var(--ip-accent) 32%, transparent);
  }
  .ip-pill[data-active="true"] {
    background: var(--ip-accent);
    border-color: var(--ip-accent);
    color: #fff;
  }

  .ip[data-card-size="small"] .ip-pills {
    gap: 0.45rem;
    margin-top: 1.1rem;
  }
  .ip[data-card-size="small"] .ip-pill {
    width: 32px;
    height: 32px;
    font-size: 0.8rem;
  }

  /* --- Modern Controls Bar (counter + progress track + arrows) --- */
  .ip-controls {
    display: flex;
    align-items: center;
    gap: 0.9rem;
    margin-top: 1.4rem;
  }
  .ip[data-card-size="small"] .ip-controls {
    gap: 0.65rem;
    margin-top: 1.05rem;
  }

  .ip-counter {
    display: inline-flex;
    align-items: baseline;
    gap: 0.3rem;
    direction: ltr;
    font-variant-numeric: tabular-nums;
    flex: 0 0 auto;
  }
  .ip-counter-cur {
    color: var(--ip-card-title);
    font-size: 0.95rem;
    font-weight: 800;
  }
  .ip-counter-sep,
  .ip-counter-total {
    color: var(--ip-card-text);
    opacity: 0.72;
    font-size: 0.78rem;
    font-weight: 600;
  }

  .ip-track {
    display: flex;
    align-items: center;
    gap: 0.28rem;
    margin-inline-end: auto;
    min-width: 0;
  }
  .ip-track-seg {
    flex: 0 1 26px;
    min-width: 14px;
    width: 24px;
    height: 34px;
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
    display: flex;
    align-items: center;
    border-radius: 6px;
  }
  .ip-track-seg::before {
    content: "";
    width: 100%;
    height: 3px;
    border-radius: 6px;
    background: color-mix(in srgb, var(--ip-card-text) 22%, transparent);
    transition: background 0.2s var(--ip-ease);
  }
  .ip-track-seg:hover::before {
    background: color-mix(in srgb, var(--ip-accent) 55%, transparent);
  }
  .ip-track-seg[data-active="true"]::before {
    background: var(--ip-accent);
  }
  .ip-track-seg:focus-visible {
    outline: 2px solid var(--ip-accent);
    outline-offset: 2px;
  }

  .ip-arrows {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    flex: 0 0 auto;
  }
  .ip-arrow {
    width: 38px;
    height: 38px;
    margin: 0;
    padding: 0;
    border-radius: 50%;
    border: 1px solid color-mix(in srgb, var(--ip-card-text) 24%, transparent);
    background: transparent;
    color: var(--ip-card-title);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    touch-action: manipulation;
    transition: background 0.18s var(--ip-ease), border-color 0.18s var(--ip-ease),
      color 0.18s var(--ip-ease), transform 0.16s var(--ip-ease);
  }
  .ip-arrow svg {
    width: 17px;
    height: 17px;
    display: block;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.9;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .ip-arrow:hover {
    background: var(--ip-card-title);
    border-color: var(--ip-card-title);
    color: var(--ip-card-bg);
  }
  .ip-arrow:active {
    transform: scale(0.94);
  }
  .ip-arrow:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--ip-accent) 38%, transparent);
  }
  .ip[data-card-size="small"] .ip-arrow {
    width: 34px;
    height: 34px;
  }

  /* ============================================================
     ZOOM LIGHTBOX MODAL
     ============================================================ */
  .ip-lightbox {
    padding: 0;
    border: 1px solid var(--ip-card-border);
    border-radius: clamp(18px, 3vw, 24px);
    background: var(--ip-card-bg);
    color: var(--ip-card-title);
    width: min(92vw, 760px);
    max-width: none;
    max-height: 90dvh;
    overflow: hidden;
    box-shadow: 0 30px 100px rgba(0, 0, 0, 0.35);
    margin: auto;
  }
  .ip-lightbox[open] {
    display: flex;
    flex-direction: column;
    animation: ip-dialog-in 0.24s var(--ip-ease) both;
  }
  .ip-lightbox::backdrop {
    background: rgba(12, 14, 18, 0.62);
    -webkit-backdrop-filter: blur(7px);
    backdrop-filter: blur(7px);
  }
  @keyframes ip-dialog-in {
    from {
      opacity: 0;
      transform: translateY(12px) scale(0.98);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  .ip-lb-media {
    position: relative;
    width: 100%;
    background: color-mix(in srgb, var(--ip-card-text) 10%, var(--ip-card-bg));
    overflow: hidden;
    touch-action: pan-y;
    flex: 1 1 auto;
    /* Keep the close button accessible on text-only features. */
    min-height: calc(14px + 38px + 14px);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .ip-lb-img {
    display: block;
    width: 100%;
    max-height: 62dvh;
    object-fit: contain;
    user-select: none;
    -webkit-user-drag: none;
  }
  .ip-lb-close {
    position: absolute;
    top: 14px;
    inset-inline-end: 14px;
    width: 38px;
    height: 38px;
    border: 0;
    border-radius: 50%;
    background: rgba(18, 20, 24, 0.65);
    color: #fff;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    -webkit-backdrop-filter: blur(8px);
    backdrop-filter: blur(8px);
    transition: background 0.18s var(--ip-ease);
  }
  .ip-lb-close:hover {
    background: rgba(18, 20, 24, 0.9);
  }
  .ip-lb-close svg {
    width: 18px;
    height: 18px;
    display: block;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .ip-lb-bar {
    overflow-y: auto;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: clamp(1rem, 3vw, 1.5rem) clamp(1.1rem, 3.5vw, 1.75rem);
    touch-action: pan-y;
  }
  .ip-lb-copy {
    flex: 1 1 240px;
    min-width: 0;
  }
  .ip-lb-title {
    margin: 0 0 0.35rem;
    color: var(--ip-card-title);
    font-size: clamp(1.05rem, 2.2vw, 1.3rem);
    font-weight: 700;
    line-height: 1.4;
  }
  .ip-lb-desc {
    margin: 0;
    color: var(--ip-card-text);
    font-size: clamp(0.88rem, 1.6vw, 0.96rem);
    line-height: 1.7;
  }
  .ip-lb-nav {
    display: inline-flex;
    align-items: center;
    gap: 0.75rem;
    flex: 0 0 auto;
  }

  /* ============================================================
     ENTRANCE ANIMATION
     ============================================================ */
  .ip[data-enter] .ip-header,
  .ip[data-enter] .ip-stage-wrap,
  .ip[data-enter] .ip-details {
    transition: opacity 0.7s var(--ip-ease), transform 0.7s var(--ip-ease);
  }
  .ip[data-enter="ready"] .ip-header,
  .ip[data-enter="ready"] .ip-stage-wrap,
  .ip[data-enter="ready"] .ip-details {
    opacity: 0;
    transform: translateY(26px);
  }
  .ip[data-enter="in"] .ip-header,
  .ip[data-enter="in"] .ip-stage-wrap,
  .ip[data-enter="in"] .ip-details {
    opacity: 1;
    transform: translateY(0);
  }
  .ip[data-enter="in"] .ip-stage-wrap {
    transition-delay: 0.08s;
  }
  .ip[data-enter="in"] .ip-details {
    transition-delay: 0.16s;
  }

  /* Markers fade/pop in after the stage settles. */
  .ip[data-enter] .ip-hotspot {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.4);
  }
  .ip[data-enter="in"] .ip-hotspot {
    animation: ip-hotspot-in 0.45s var(--ip-ease) forwards;
    animation-delay: var(--ip-hs-delay, 0.4s);
  }
  @keyframes ip-hotspot-in {
    to {
      opacity: 1;
      transform: translate(-50%, -50%) scale(1);
    }
  }

  /* ============================================================
     REDUCED MOTION
     ============================================================ */
  @media (prefers-reduced-motion: reduce) {
    .ip[data-enter] .ip-header,
    .ip[data-enter] .ip-stage-wrap,
    .ip[data-enter] .ip-details,
    .ip[data-enter] .ip-hotspot {
      transition: none !important;
      animation: none !important;
      opacity: 1 !important;
      transform: none !important;
    }
    .ip[data-enter] .ip-hotspot {
      transform: translate(-50%, -50%) !important;
    }
    .ip-hotspot::before {
      animation: none !important;
    }
    .ip-detail-img.is-enter,
    .ip-detail-title.is-enter,
    .ip-detail-desc.is-enter,
    .ip-lightbox[open] {
      animation: none !important;
    }
  }

  @media (min-width: 768px) {
    .ip {
      padding-block: var(--sp-top-d) var(--sp-bot-d);
    }
  }
`;
var Z = Object.defineProperty, y = (s, e, t, i) => {
  for (var a = void 0, r = s.length - 1, o; r >= 0; r--)
    (o = s[r]) && (a = o(e, t, a) || a);
  return a && Z(e, t, a), a;
};
const S = class S extends V {
  constructor() {
    super(...arguments), this._active = 0, this._animState = "ready", this._zoomOpen = !1, this._autoplayTimer = null, this._interactionPaused = !1, this._lastRenderedActive = 0, this._io = null, this._swipeStart = null, this._onTouchStart = (e) => {
      this._swipeStart = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
    }, this._onTouchEnd = (e) => {
      const t = this._swipeStart;
      if (this._swipeStart = null, !t || e.changedTouches.length === 0) return;
      const i = e.changedTouches[0], a = i.clientX - t.x, r = i.clientY - t.y;
      if (Math.abs(a) > 38 && Math.abs(a) > Math.abs(r) * 1.4) {
        const o = this._lang() === "en" ? -1 : 1;
        this._step(a > 0 ? o : -o);
      }
    }, this._onKeyDown = (e) => {
      var o;
      if (e.altKey || e.ctrlKey || e.metaKey || e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const t = this._hotspots().length;
      if (t < 2) return;
      e.preventDefault();
      const i = this._lang() !== "en", a = e.key === "ArrowLeft" ? i ? 1 : -1 : i ? -1 : 1;
      this._step(a);
      const r = (o = this.shadowRoot) == null ? void 0 : o.activeElement;
      if (r != null && r.classList.contains("ip-hotspot")) {
        const p = this._activeIndex(t);
        this.updateComplete.then(() => {
          var l;
          (l = this.renderRoot.querySelectorAll(
            ".ip-hotspot"
          )[p]) == null || l.focus({ preventScroll: !0 });
        });
      }
    }, this._closeZoom = () => {
      const e = this.renderRoot.querySelector(
        ".ip-lightbox"
      );
      e != null && e.open && e.close(), this._zoomOpen = !1, this._resumeInteraction();
    }, this._onDialogClick = (e) => {
      const t = e.currentTarget;
      if (e.target !== t) return;
      const i = t.getBoundingClientRect();
      (e.clientX < i.left || e.clientX > i.right || e.clientY < i.top || e.clientY > i.bottom) && this._closeZoom();
    }, this._onDialogClose = () => {
      this._zoomOpen && (this._zoomOpen = !1, this._resumeInteraction());
    }, this._pauseInteraction = () => {
      this._interactionPaused || (this._interactionPaused = !0, this._teardownAutoplay());
    }, this._resumeInteraction = () => {
      this._interactionPaused && (this._zoomOpen || (this._interactionPaused = !1, this._setupAutoplay()));
    };
  }
  // ------------------------------------------------------------
  // Value helpers
  // ------------------------------------------------------------
  _clampPct(e, t) {
    const i = this._num(e, t);
    return Math.max(0, Math.min(100, i));
  }
  _pad2(e) {
    return e < 10 ? `0${e}` : String(e);
  }
  // ------------------------------------------------------------
  // Hotspots
  // ------------------------------------------------------------
  /** Hotspots that carry renderable feature content (image/title/description). */
  _hotspots() {
    var t;
    const e = (t = this.config) == null ? void 0 : t.hotspots;
    return Array.isArray(e) ? e.filter(
      (i) => !!i && typeof i == "object" && (!!i.image || !!this.localizedString(i.title) || !!this.localizedString(i.description))
    ) : [];
  }
  /** Clamp the active index against the current hotspot count. */
  _activeIndex(e) {
    return e <= 0 ? 0 : Math.max(0, Math.min(e - 1, this._active));
  }
  /** Resolve a marker position, falling back to a tidy staggered layout. */
  _pos(e, t) {
    const i = e.x !== void 0 && e.x !== null && e.x !== "", a = e.y !== void 0 && e.y !== null && e.y !== "", r = 20 + t % 4 * 20, o = 25 + Math.floor(t / 4) * 25;
    return {
      x: this._clampPct(e.x, i ? 50 : r),
      y: this._clampPct(e.y, a ? 50 : o)
    };
  }
  _setActive(e) {
    const t = this._hotspots().length;
    if (t === 0) return;
    const i = Math.max(0, Math.min(t - 1, e));
    i !== this._active && (this._active = i);
  }
  _step(e) {
    const t = this._hotspots().length;
    if (t < 2) return;
    const i = this._activeIndex(t);
    this._active = (i + e + t) % t;
  }
  // ------------------------------------------------------------
  // Zoom lightbox
  // ------------------------------------------------------------
  _openZoom() {
    this._zoomOpen = !0, this._pauseInteraction(), this.updateComplete.then(() => {
      const e = this.renderRoot.querySelector(
        ".ip-lightbox"
      );
      if (e && !e.open)
        try {
          e.showModal();
        } catch {
          e.setAttribute("open", "");
        }
    });
  }
  // ------------------------------------------------------------
  // Lifecycle
  // ------------------------------------------------------------
  connectedCallback() {
    var i;
    super.connectedCallback();
    const e = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches, t = ((i = this.config) == null ? void 0 : i.enable_entrance_anim) === !1;
    e || t ? this._animState = "in" : requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        this._animState = "in";
      });
    }), "IntersectionObserver" in window && (this._io = new IntersectionObserver(
      (a) => {
        const r = a[0];
        r && this.toggleAttribute("out-of-view", !r.isIntersecting);
      },
      { threshold: 0 }
    ), this._io.observe(this));
  }
  disconnectedCallback() {
    var e;
    super.disconnectedCallback(), this._teardownAutoplay(), (e = this._io) == null || e.disconnect(), this._io = null;
  }
  updated(e) {
    const t = this._activeIndex(this._hotspots().length);
    t !== this._lastRenderedActive && (this._lastRenderedActive = t, this._replayDetailFade()), this._teardownAutoplay(), this._setupAutoplay();
  }
  _replayDetailFade() {
    const e = [".ip-detail-img", ".ip-detail-title", ".ip-detail-desc"];
    for (const t of e) {
      const i = this.renderRoot.querySelector(t);
      i && (i.classList.remove("is-enter"), i.offsetWidth, i.classList.add("is-enter"));
    }
  }
  // ------------------------------------------------------------
  // Autoplay (auto-advance through hotspots)
  // ------------------------------------------------------------
  _setupAutoplay() {
    const e = this.config || {};
    if (!e.autoplay || this._interactionPaused || this._zoomOpen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = this._hotspots().length;
    if (t < 2) return;
    const i = Math.max(
      2,
      this._num(this._pickValue(e.autoplay_delay, "5"), 5)
    ) * 1e3;
    this._autoplayTimer = window.setTimeout(() => {
      this._autoplayTimer = null;
      const a = (this._activeIndex(t) + 1) % t;
      this._active = a;
    }, i);
  }
  _teardownAutoplay() {
    this._autoplayTimer && (clearTimeout(this._autoplayTimer), this._autoplayTimer = null);
  }
  // ------------------------------------------------------------
  // SVG icons (explicit methods so no field-id string literals are interpolated)
  // ------------------------------------------------------------
  _expandIcon() {
    return n`<svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
    </svg>`;
  }
  _closeIcon() {
    return n`<svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>`;
  }
  _prevIcon(e) {
    return e ? n`<svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m9 6 6 6-6 6" />
        </svg>` : n`<svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m15 6-6 6 6 6" />
        </svg>`;
  }
  _nextIcon(e) {
    return e ? n`<svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m15 6-6 6 6 6" />
        </svg>` : n`<svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m9 6 6 6-6 6" />
        </svg>`;
  }
  // ------------------------------------------------------------
  // Host style (CSS custom properties)
  // ------------------------------------------------------------
  _buildHostStyle(e, t) {
    const i = t === "natural" ? "4 / 3" : t.replace("/", " / "), a = [
      e.bg_color ? `--ip-bg:${e.bg_color}` : "",
      e.title_color ? `--ip-title:${e.title_color}` : "",
      e.subtitle_color ? `--ip-subtitle:${e.subtitle_color}` : "",
      e.accent_color ? `--ip-accent:${e.accent_color}` : "",
      e.card_bg ? `--ip-card-bg:${e.card_bg}` : "",
      e.card_title_color ? `--ip-card-title:${e.card_title_color}` : "",
      e.card_text_color ? `--ip-card-text:${e.card_text_color}` : "",
      e.marker_bg ? `--ip-marker-bg:${e.marker_bg}` : "",
      `--ip-detail-aspect:${i}`
    ];
    return a.push(...F(e, (r, o) => this._pickValue(r, o))), a.filter(Boolean).join("; ");
  }
  // ------------------------------------------------------------
  // Render
  // ------------------------------------------------------------
  render() {
    const e = this.config || {}, t = this._lang() === "ar", i = this._pickValue(e.theme, "light"), a = this._pickValue(e.header_layout, "top"), r = this._pickValue(
      e.mobile_card_layout,
      "stacked"
    ), o = this._pickValue(e.hotspot_size, "medium"), p = this._pickValue(
      e.detail_image_aspect,
      "4/3"
    ), c = this._pickValue(e.card_size, "medium"), l = this._pickValue(
      e.detail_media_width,
      "medium"
    ), u = this._pickValue(e.content_align, "start"), b = this._pickValue(e.nav_style, "pills"), g = !!e.reverse_layout, M = e.enable_pulse !== !1, E = e.show_pills !== !1, A = !!e.enable_zoom, O = !!e.fade_stage_edges, D = e.enable_entrance_anim !== !1 ? this._animState : "in", T = this._buildHostStyle(e, p), _ = this.localizedString(e.eyebrow), f = this.localizedString(e.section_title), k = this.localizedString(e.section_subtitle), C = (e.product_image || "").trim(), h = this._hotspots(), v = this._activeIndex(h.length);
    if (!C && h.length === 0)
      return n`<section class="ip" data-theme=${i} style=${T}>
        <p class="ip-empty">
          ${t ? "أضف صورة المنتج ومؤشرًا واحدًا على الأقل لعرض هذا القسم." : "Add a product image and at least one hotspot to display this section."}
        </p>
      </section>`;
    const L = _ || f || k ? n`<header class="ip-header">
            ${_ ? n`<p class="ip-eyebrow">${_}</p>` : d}
            ${f ? n`<h2 class="ip-title">${f}</h2>` : d}
            ${k ? n`<p class="ip-subtitle">${k}</p>` : d}
          </header>` : d, $ = h[v];
    return n`
      <section
        class="ip"
        data-theme=${i}
        data-header-layout=${a}
        data-mobile-card=${r}
        data-reverse=${g ? "on" : "off"}
        data-hs=${o}
        data-card-size=${c}
        data-media-width=${l}
        data-content-align=${u}
        data-pulse=${M ? "on" : "off"}
        data-fade-edges=${O ? "on" : "off"}
        data-enter=${D}
        style=${T}
        aria-label=${f || (t ? "مميزات المنتج" : "Product features")}
        @pointerenter=${this._pauseInteraction}
        @pointerleave=${this._resumeInteraction}
        @focusin=${this._pauseInteraction}
        @focusout=${this._resumeInteraction}
        @keydown=${this._onKeyDown}
      >
        <div class="ip-shell">
          ${L}
          <div class="ip-content" data-reverse=${g ? "on" : "off"}>
            ${this._renderStage(C, h, v, t)}
            ${h.length ? this._renderDetails(
      $,
      h,
      v,
      E,
      b,
      A,
      t
    ) : d}
          </div>
        </div>
        ${A && $ ? this._renderLightbox($, h, v, t) : d}
      </section>
    `;
  }
  _renderStage(e, t, i, a) {
    return n`
      <div class="ip-stage-wrap">
        <div
          class="ip-stage"
          @touchstart=${this._onTouchStart}
          @touchend=${this._onTouchEnd}
        >
          ${e ? n`<img
                class="ip-img"
                src=${e}
                alt=${a ? "صورة المنتج" : "Product image"}
                draggable="false"
              />` : n`<div class="ip-stage-empty">
                ${a ? "أضف صورة المنتج" : "Add a product image"}
              </div>`}
          ${e ? t.map((r, o) => {
      const { x: p, y: c } = this._pos(r, o), l = this.localizedString(r.title) || `${a ? "ميزة" : "Feature"} ${o + 1}`;
      return n`<button
                  type="button"
                  class="ip-hotspot"
                  data-active=${o === i ? "true" : "false"}
                  style=${`left:${p}%; top:${c}%; --ip-hs-delay:${(0.4 + o * 0.08).toFixed(2)}s`}
                  aria-pressed=${o === i ? "true" : "false"}
                  aria-label=${l}
                  @click=${() => this._setActive(o)}
                >
                  ${o + 1}
                </button>`;
    }) : d}
        </div>
      </div>
    `;
  }
  _renderDetails(e, t, i, a, r, o, p) {
    var g;
    const c = this._pickValue(
      (g = this.config) == null ? void 0 : g.detail_image_aspect,
      "4/3"
    ), l = (e == null ? void 0 : e.image) || "", u = this.localizedString(e == null ? void 0 : e.title), b = this.localizedString(
      e == null ? void 0 : e.description
    );
    return n`
      <aside
        class="ip-details"
        data-has-media=${l ? "true" : "false"}
        aria-live="polite"
        @touchstart=${this._onTouchStart}
        @touchend=${this._onTouchEnd}
      >
        <div
          class="ip-detail-media"
          data-aspect=${c}
          data-empty=${l ? "false" : "true"}
        >
          ${l ? n`<img
                class="ip-detail-img is-enter"
                src=${l}
                alt=${u || (p ? "صورة الميزة" : "Feature image")}
                loading="lazy"
                draggable="false"
              />` : d}
          ${l && o ? n`<button
                type="button"
                class="ip-zoom-btn"
                aria-label=${p ? "تكبير صورة الميزة" : "Zoom feature image"}
                @click=${() => this._openZoom()}
              >
                <span class="ip-zoom-icon">${this._expandIcon()}</span>
              </button>` : d}
        </div>
        ${u ? n`<h3 class="ip-detail-title is-enter">${u}</h3>` : d}
        ${b ? n`<p class="ip-detail-desc is-enter">${b}</p>` : d}
        ${a && t.length > 1 ? r === "controls" ? this._renderControlsBar(t, i, p) : this._renderPills(t, i, p) : d}
      </aside>
    `;
  }
  _renderPills(e, t, i) {
    return n`<div class="ip-pills">
      ${e.map(
      (a, r) => n`<button
          type="button"
          class="ip-pill"
          data-active=${r === t ? "true" : "false"}
          aria-pressed=${r === t ? "true" : "false"}
          aria-label=${this.localizedString(a.title) || `${i ? "ميزة رقم" : "Feature"} ${r + 1}`}
          @click=${() => this._setActive(r)}
        >
          ${r + 1}
        </button>`
    )}
    </div>`;
  }
  _renderControlsBar(e, t, i) {
    return n`<div class="ip-controls">
      <div class="ip-counter" aria-hidden="true">
        <b class="ip-counter-cur">${this._pad2(t + 1)}</b>
        <span class="ip-counter-sep">/</span>
        <span class="ip-counter-total">${this._pad2(e.length)}</span>
      </div>
      <div class="ip-track">
        ${e.map(
      (a, r) => n`<button
            type="button"
            class="ip-track-seg"
            data-active=${r === t ? "true" : "false"}
            aria-pressed=${r === t ? "true" : "false"}
            aria-label=${this.localizedString(a.title) || `${i ? "ميزة رقم" : "Feature"} ${r + 1}`}
            @click=${() => this._setActive(r)}
          ></button>`
    )}
      </div>
      <div class="ip-arrows">
        <button
          type="button"
          class="ip-arrow"
          aria-label=${i ? "الميزة السابقة" : "Previous feature"}
          @click=${() => this._step(-1)}
        >
          ${this._prevIcon(i)}
        </button>
        <button
          type="button"
          class="ip-arrow"
          aria-label=${i ? "الميزة التالية" : "Next feature"}
          @click=${() => this._step(1)}
        >
          ${this._nextIcon(i)}
        </button>
      </div>
    </div>`;
  }
  _renderLightbox(e, t, i, a) {
    const r = e.image || "", o = this.localizedString(e.title), p = this.localizedString(
      e.description
    );
    return n`<dialog
      class="ip-lightbox"
      aria-label=${o || (a ? "معاينة الميزة" : "Feature preview")}
      @click=${this._onDialogClick}
      @close=${this._onDialogClose}
    >
      <div
        class="ip-lb-media"
        @touchstart=${this._onTouchStart}
        @touchend=${this._onTouchEnd}
      >
        ${r ? n`<img
              class="ip-lb-img"
              src=${r}
              alt=${o || (a ? "صورة الميزة" : "Feature image")}
              draggable="false"
            />` : d}
        <button
          type="button"
          class="ip-lb-close"
          aria-label=${a ? "إغلاق" : "Close"}
          @click=${this._closeZoom}
        >
          ${this._closeIcon()}
        </button>
      </div>
      <div
        class="ip-lb-bar"
        @touchstart=${this._onTouchStart}
        @touchend=${this._onTouchEnd}
      >
        <div class="ip-lb-copy">
          ${o ? n`<h3 class="ip-lb-title">${o}</h3>` : d}
          ${p ? n`<p class="ip-lb-desc">${p}</p>` : d}
        </div>
        ${t.length > 1 ? n`<div class="ip-lb-nav">
              <div class="ip-counter" aria-hidden="true">
                <b class="ip-counter-cur">${this._pad2(i + 1)}</b>
                <span class="ip-counter-sep">/</span>
                <span class="ip-counter-total"
                  >${this._pad2(t.length)}</span
                >
              </div>
              <div class="ip-arrows">
                <button
                  type="button"
                  class="ip-arrow"
                  aria-label=${a ? "الميزة السابقة" : "Previous feature"}
                  @click=${() => this._step(-1)}
                >
                  ${this._prevIcon(a)}
                </button>
                <button
                  type="button"
                  class="ip-arrow"
                  aria-label=${a ? "الميزة التالية" : "Next feature"}
                  @click=${() => this._step(1)}
                >
                  ${this._nextIcon(a)}
                </button>
              </div>
            </div>` : d}
      </div>
    </dialog>`;
  }
};
S.styles = Y;
let m = S;
y([
  P({ type: Object })
], m.prototype, "config");
y([
  z()
], m.prototype, "_active");
y([
  z()
], m.prototype, "_animState");
y([
  z()
], m.prototype, "_zoomOpen");
typeof m < "u" && m.registerSallaComponent("salla-interactive-product");
export {
  m as default
};
