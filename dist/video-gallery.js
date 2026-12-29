import { LitElement as Y, html as o, css as U, nothing as d } from "lit";
import { property as K, state as x } from "lit/decorators.js";
import { keyed as X } from "lit/directives/keyed.js";
function G(n, t) {
  if (typeof n == "string") return n;
  if (!n || typeof n != "object") return "";
  const e = n[t] || n.ar || n.en || "";
  return typeof e == "string" ? e.trim() : "";
}
function B() {
  return (document.documentElement.lang || "ar").toLowerCase().startsWith("en") ? "en" : "ar";
}
function N(n) {
  return n.replace(/[٠-٩]/g, (t) => String(t.charCodeAt(0) - 1632)).replace(/[۰-۹]/g, (t) => String(t.charCodeAt(0) - 1776));
}
class J extends Y {
  /**
   * Twilight transform injects `Component.registerSallaComponent(...)`.
   * Statics inherit, so `this` is the concrete component. The polling
   * fallback handles preview contexts where `Salla` loads after the
   * component file executes.
   */
  static registerSallaComponent(t) {
    const e = String(t || "").trim(), i = e.toLowerCase().replace(/[^a-z0-9._-]/g, "-"), r = i.includes("-") ? i : `salla-${i || "component"}`, a = () => `${r}-${Math.random().toString(36).substring(2, 8)}`, s = () => {
      var h;
      const c = (h = window.Salla) == null ? void 0 : h.bundles;
      return c && typeof c.registerComponent == "function" ? (c.registerComponent(e, {
        component: this,
        dynamicTagName: a()
      }), !0) : !1;
    };
    if (s()) return;
    const l = window.setInterval(() => {
      s() && window.clearInterval(l);
    }, 100);
    window.setTimeout(() => window.clearInterval(l), 5e3);
  }
  /** Resolved document language. */
  _lang() {
    return B();
  }
  /** Pull the store-language string out of a Salla multilanguage value. */
  localizedString(t) {
    return G(t, this._lang());
  }
  /** Dropdown-list values from settings may come as [{ label, value }]. */
  _pickValue(t, e) {
    if (typeof t == "string" && t) return t;
    if (Array.isArray(t) && t.length > 0) {
      const i = t[0];
      if (i && typeof i.value == "string" && i.value)
        return i.value;
    }
    return e;
  }
  /** See module-level toLatinDigits; exposed for subclasses. */
  _toLatinDigits(t) {
    return N(t);
  }
  /** Coerce a config number that may arrive as a string (Arabic-Indic
      digits included) or as a [{ value }] dropdown selection. */
  _num(t, e) {
    if (typeof t == "number" && !Number.isNaN(t)) return t;
    if (typeof t == "string" && t.trim() !== "") {
      const i = Number(N(t.trim()));
      if (!Number.isNaN(i)) return i;
    }
    if (Array.isArray(t) && t.length > 0) {
      const i = t[0];
      if ((i == null ? void 0 : i.value) !== void 0) return this._num(i.value, e);
    }
    return e;
  }
}
const C = {
  none: 0,
  xs: 12,
  sm: 24,
  md: 40,
  lg: 56,
  xl: 72
}, S = {
  none: 0,
  xs: 20,
  sm: 32,
  md: 64,
  lg: 96,
  xl: 128
};
function Q(n, t, e = "md", i = "md") {
  const r = t(n == null ? void 0 : n.space_top, e), a = t(n == null ? void 0 : n.space_bottom, i), s = C[r] ?? C.md, l = C[a] ?? C.md, c = S[r] ?? S.md, h = S[a] ?? S.md;
  return [
    `--sp-top-m:${s}px`,
    `--sp-bot-m:${l}px`,
    `--sp-top-d:${c}px`,
    `--sp-bot-d:${h}px`
  ];
}
function A() {
  const n = window;
  return n.salla ?? n.Salla ?? null;
}
function Z(n) {
  if (!n) return null;
  if (typeof n == "string" || typeof n == "number") {
    const s = Number(n);
    return !s || Number.isNaN(s) ? null : { id: s, label: "" };
  }
  const t = Array.isArray(n) ? n[0] : n;
  if (!t) return null;
  if (typeof t == "string" || typeof t == "number") {
    const s = Number(t);
    return !s || Number.isNaN(s) ? null : { id: s, label: "" };
  }
  if (typeof t != "object") return null;
  const e = t, i = e.value ?? e.id ?? e.product_id;
  if (i == null) return null;
  const r = typeof i == "number" ? i : Number(i);
  if (!r || Number.isNaN(r)) return null;
  const a = String(e.label ?? e.name ?? e.title ?? "").trim();
  return { id: r, label: a };
}
function P(n) {
  if (typeof n == "number") return Number.isNaN(n) ? void 0 : n;
  if (n && typeof n == "object") {
    const i = n;
    return P(i.amount ?? i.value ?? i.price);
  }
  if (typeof n != "string") return;
  const t = N(n).replace(/[^0-9.,]/g, "").replace(/,/g, "");
  if (!t) return;
  const e = parseFloat(t);
  return Number.isNaN(e) ? void 0 : e;
}
function tt(n) {
  return Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.?0+$/, "");
}
const et = {
  SAR: "ر.س",
  AED: "د.إ",
  KWD: "د.ك",
  BHD: "د.ب",
  QAR: "ر.ق",
  OMR: "ر.ع",
  EGP: "ج.م",
  JOD: "د.أ",
  YER: "ر.ي"
};
function W(n) {
  const t = n.trim().toUpperCase();
  return t ? B() === "ar" ? et[t] ?? t : t : "";
}
function it(n, t) {
  var s;
  if (typeof n != "string") return "";
  if (!n.includes("<")) return n.trim();
  const e = (s = /\bsicon-([a-z]{3})\b/i.exec(n)) == null ? void 0 : s[1], i = n.replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/gi, " ").replace(/&amp;/gi, "&").replace(/\s+/g, " ").trim();
  if (!i) return "";
  if (!!/[^\d.,\s\u0660-\u0669\u06f0-\u06f9]/.test(i)) return i;
  const a = t || e;
  return a ? `${i} ${W(a)}` : i;
}
function j(n, t) {
  if (n == null || Number.isNaN(n)) return "";
  const e = A();
  try {
    if (e && typeof e.money == "function") {
      const r = it(
        t ? e.money({ amount: n, currency: t }) : e.money(n),
        t
      );
      if (r) return r;
    }
  } catch {
  }
  const i = tt(n);
  return t ? `${i} ${W(t)}` : i;
}
async function rt(n, t = "") {
  var $, y, w, V, q, L, E, I, F, D, O;
  const e = A();
  if (!e) throw new Error("Salla SDK unavailable");
  typeof e.onReady == "function" && await e.onReady();
  const i = (($ = e.product) == null ? void 0 : $.getDetails) ?? ((w = (y = e.product) == null ? void 0 : y.api) == null ? void 0 : w.getDetails);
  if (typeof i != "function")
    throw new Error("getDetails unavailable");
  const r = await i.call(e.product, n), a = (r == null ? void 0 : r.data) ?? r;
  if (!a) throw new Error("empty product payload");
  const s = ((V = a.image) == null ? void 0 : V.url) || ((q = a.image) == null ? void 0 : q.thumbnail) || Array.isArray(a.images) && (((L = a.images[0]) == null ? void 0 : L.url) || a.images[0]) || a.thumbnail || a.main_image || "", l = a.url || ((E = a.urls) == null ? void 0 : E.customer) || ((I = a.urls) == null ? void 0 : I.product) || a.permalink || `/p${n}`, c = P(a.price), h = P(a.regular_price), p = P(a.sale_price);
  let u = h ?? c, g = c ?? h;
  p !== void 0 && p > 0 && (g = p, (u === void 0 || u <= p) && (u = h ?? c ?? p));
  const b = (!!(a.is_on_sale ?? a.on_sale ?? a.has_offer) || p !== void 0) && u !== void 0 && g !== void 0 && g < u, M = a.currency || ((F = a.price) == null ? void 0 : F.currency) || ((D = a.regular_price) == null ? void 0 : D.currency) || void 0;
  return {
    name: String(a.name || a.title || t || `#${n}`),
    image: s || void 0,
    imageAlt: String(((O = a.image) == null ? void 0 : O.alt) || a.name || ""),
    url: l,
    regular: u,
    sale: b ? g : void 0,
    onSale: b,
    currency: M
  };
}
function _(n, t = !1) {
  if (typeof n != "string") return "";
  const e = n.trim();
  if (t && /^data:image\/(?:webp|png|jpe?g|gif|avif);base64,/i.test(e)) return e;
  if (!/^(?:https?:\/\/|\/(?!\/))/i.test(e)) return "";
  try {
    const i = new URL(e, document.baseURI);
    return ["https:", "http:"].includes(i.protocol) ? i.href : "";
  } catch {
    return "";
  }
}
function z(n, t) {
  return n && /^#[\da-f]{6}$/i.test(n) ? n : t;
}
function H(n, t) {
  return ["9/16", "2/3", "4/5", "1/1", "16/9"].includes(n) ? n : t;
}
function T(n) {
  const t = Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
const at = {
  play: "M7 4.8a1 1 0 0 1 1.5-.85l12 7.2a1 1 0 0 1 0 1.7l-12 7.2A1 1 0 0 1 7 19.2Z",
  pause: "M6 4h4v16H6zM14 4h4v16h-4z",
  close: "M6 6l12 12M18 6 6 18",
  left: "m15 5-7 7 7 7",
  right: "m9 5 7 7-7 7",
  down: "m5 9 7 7 7-7",
  up: "m5 15 7-7 7 7",
  expand: "M9 4H4v5M15 4h5v5M9 20H4v-5m11 5h5v-5",
  sound: "M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14",
  mute: "M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5",
  bag: "M4 8h16l1 13H3zM8 10V7a4 4 0 0 1 8 0v3",
  check: "M5 12.5 10 17.5 19 7",
  retry: "M3 11a9 9 0 1 1 2 7M3 5v6h6"
};
function m(n) {
  const t = n === "play" || n === "pause";
  return o`<svg
    aria-hidden="true"
    width="22"
    height="22"
    viewBox="0 0 24 24"
    stroke-linejoin="round"
    stroke-linecap="round"
    stroke-width="1.85"
    stroke=${t ? "none" : "currentColor"}
    fill=${t ? "currentColor" : "none"}
  >
    <path d=${at[n]}></path>
  </svg>`;
}
const st = U`
  :host {
    display: block;
    min-width: 0;
    font: inherit;
    container-type: inline-size;
  }
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }
  section {
    --cols: var(--cols-m);
    --ratio: var(--ratio-m);
    color: var(--ink);
    background: var(--paper);
    padding: var(--sp-top-m) clamp(14px, 4cqi, 44px) var(--sp-bot-m);
    line-height: 1.5;
    text-align: start;
  }
  .wrap {
    max-width: 1280px;
    margin-inline: auto;
  }
  button,
  a {
    font: inherit;
    cursor: pointer;
    color: inherit;
    background: none;
    border: 0;
    padding: 0;
    text-decoration: none;
    -webkit-tap-highlight-color: transparent;
  }
  button:focus-visible,
  a:focus-visible,
  input:focus-visible {
    outline: 3px solid var(--accent);
    outline-offset: 2px;
  }
  button:disabled {
    opacity: 0.38;
    cursor: default;
  }
  svg {
    flex: none;
    display: block;
    pointer-events: none;
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 20px;
  }
  .heading {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .tagline {
    display: flex;
    align-items: center;
    gap: 9px;
    color: var(--accent);
    font-size: clamp(13px, 1.6cqi, 16px);
    font-weight: 600;
  }
  .tagline::before {
    content: "";
    width: 22px;
    height: 2px;
    border-radius: 5px;
    background: currentColor;
  }
  h2 {
    font-size: clamp(23px, 3.5cqi, 40px);
    font-weight: 750;
    line-height: 1.42;
    margin: 0;
  }
  .tagline + h2 {
    margin-top: 4px;
  }
  [data-align="center"] header {
    justify-content: center;
    position: relative;
    text-align: center;
  }
  [data-align="center"] .heading:not(:only-child) {
    max-width: calc(100% - 168px);
  }
  [data-align="center"] .tagline {
    justify-content: center;
  }
  [data-align="center"] .tagline::after {
    content: "";
    width: 22px;
    height: 2px;
    background: currentColor;
  }
  [data-align="center"] .heading:not(:empty) + .arrows {
    position: absolute;
    inset-inline-end: 0;
  }
  .arrows {
    display: flex;
    gap: 6px;
    flex: none;
  }
  .round,
  .play-icon {
    display: inline-grid;
    place-items: center;
    border-radius: 50%;
    width: 36px;
    height: 36px;
    transition:
      background-color 0.2s ease,
      color 0.2s ease,
      transform 0.2s ease;
  }
  .arrows button {
    border: 1px solid color-mix(in srgb, var(--ink) 17%, transparent);
  }
  .arrows button svg {
    width: 17px;
  }
  .arrows button:enabled:hover {
    color: var(--paper);
    background: var(--ink);
  }
  .rail,
  .filmstrip {
    display: flex;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
  }
  .rail::-webkit-scrollbar,
  .filmstrip::-webkit-scrollbar {
    display: none;
  }
  .rail,
  .grid {
    gap: var(--gap);
    align-items: start;
  }
  .rail {
    --tile: calc((100% - (var(--cols) - 1) * var(--gap)) / var(--cols));
    user-select: none;
  }
  .rail.dragging {
    scroll-snap-type: none;
  }
  .rail.dragging,
  .rail.dragging * {
    cursor: grabbing;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
  }
  .tile {
    position: relative;
    min-width: 0;
  }
  .rail .tile {
    flex: none;
    width: var(--tile);
    scroll-snap-align: start;
  }
  .rail[data-focus] {
    --tile: min(76%, var(--focus-width));
  }
  .rail[data-focus] .tile {
    scroll-snap-align: center;
    transition:
      transform 0.35s ease,
      opacity 0.35s ease;
  }
  .rail[data-focus] .tile:first-child {
    margin-inline-start: calc((100% - var(--tile)) / 2);
  }
  .rail[data-focus] .tile:last-child {
    margin-inline-end: calc((100% - var(--tile)) / 2);
  }
  .rail[data-focus] .tile:not([data-focus]) {
    opacity: 0.6;
    transform: scale(0.9);
  }
  .frame {
    width: 100%;
    aspect-ratio: var(--ratio);
    position: relative;
    min-width: 0;
    max-height: 80dvh;
  }
  .cover-button,
  .cover {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: var(--radius);
    position: relative;
  }
  .cover-button {
    position: absolute;
    inset: 0;
  }
  .cover-button:focus-visible,
  .filmstrip button:focus-visible {
    outline-offset: -4px;
  }
  .cover {
    isolation: isolate;
    overflow: hidden;
    background: #18181b;
    color: #fff;
    display: grid;
    place-items: center;
  }
  .still,
  .teaser,
  .blur,
  .player {
    position: absolute;
    inset: 0;
    object-fit: cover;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  .still {
    transition: transform 0.55s cubic-bezier(0.2, 0.8, 0.3, 1);
  }
  .blur {
    transform: scale(1.25);
    filter: blur(18px);
    opacity: 0.64;
  }
  [data-fit="contain"] :is(.still, .teaser, .player),
  [data-fit="blur"] :is(.still, .teaser, .player) {
    object-fit: contain;
  }
  .cover::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, #0000 45%, #0002);
  }
  .play-icon {
    position: relative;
    z-index: 1;
    color: white;
    width: clamp(38px, 5.8cqi, 62px);
    height: auto;
    aspect-ratio: 1;
    border: 1px solid #fff6;
    background: #19152636;
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }
  .play-icon svg {
    width: 48%;
    height: 48%;
  }
  .play-icon[data-icon="solid"] {
    background: var(--accent);
    border: 0;
  }
  .play-icon[data-icon="minimal"] {
    background: none;
    backdrop-filter: none;
    border: 0;
    filter: drop-shadow(0 2px 5px #0009);
  }
  .overlay-heading {
    position: absolute;
    inset: auto 0 0;
    text-align: start;
    font-weight: 650;
    overflow-wrap: anywhere;
    padding: clamp(34px, 6cqi, 80px) clamp(10px, 1.7cqi, 24px) clamp(10px, 1.8cqi, 22px);
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
    background: linear-gradient(transparent, #100c0adc);
    font-size: clamp(13px, 1.85cqi, 20px);
  }
  .below {
    margin-top: 10px;
    font-size: clamp(13px, 1.6cqi, 17px);
    font-weight: 600;
    overflow-wrap: anywhere;
  }
  [data-layout="circles"] .rail {
    --tile: var(--size);
  }
  [data-layout="circles"] .frame {
    aspect-ratio: 1;
    max-height: none;
  }
  [data-layout="circles"] .cover-button {
    border-radius: 50%;
    background: linear-gradient(
      145deg,
      var(--accent),
      color-mix(in srgb, var(--accent) 52%, #ff6b9e) 56%,
      color-mix(in srgb, var(--accent) 34%, #ffba51)
    );
    padding: 3px;
    transition: background 0.25s ease;
  }
  [data-layout="circles"][data-ring="plain"] .cover-button {
    background: var(--accent);
  }
  [data-layout="circles"] .tile[data-watched]:not([data-active]) .cover-button {
    background: color-mix(in srgb, var(--ink) 22%, transparent);
  }
  [data-layout="circles"] .cover {
    border-radius: 50%;
    border: 3px solid var(--paper);
  }
  [data-layout="circles"][data-ring="none"] .cover-button {
    background: none;
    padding: 0;
  }
  [data-layout="circles"][data-ring="none"] .cover {
    border: 0;
  }
  [data-layout="circles"] .below {
    text-align: center;
    font-size: 14px;
  }
  [data-layout="circles"] .tile[data-active] .cover::after {
    background: #0006;
  }
  [data-layout="circles"] .tile[data-active] .cover::before {
    content: "";
    z-index: 2;
    width: 12px;
    height: 18px;
    border-inline: 4px solid white;
  }
  .inline-circles {
    width: 100%;
    max-width: 680px;
    margin: 20px auto 0;
    position: relative;
    aspect-ratio: 16/10;
    min-height: 200px;
    max-height: 75dvh;
  }
  .cinema {
    margin: auto;
  }
  .cinema .frame {
    max-height: 62dvh;
  }
  .cinema .overlay-heading {
    font-size: clamp(20px, 3.2cqi, 32px);
    padding: 70px 5% 4%;
  }
  .filmstrip {
    margin-top: 14px;
    padding-block: 3px;
    gap: var(--gap);
    justify-content: safe center;
  }
  .filmstrip button {
    position: relative;
    border-radius: 10px;
    width: clamp(58px, 13%, 112px);
    aspect-ratio: 4/3;
    flex: none;
    overflow: hidden;
    scroll-snap-align: center;
    opacity: 0.6;
  }
  .filmstrip button[aria-pressed="true"] {
    opacity: 1;
  }
  .filmstrip button[aria-pressed="true"]::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    border: 2px solid var(--accent);
    box-shadow: inset 0 0 0 2px var(--paper);
  }
  .pages {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    margin-top: 14px;
  }
  .pages button {
    padding: 10px 5px;
    border-radius: 10px;
  }
  .pages button::after {
    content: "";
    display: block;
    background: currentColor;
    opacity: 0.22;
    width: 7px;
    height: 7px;
    border-radius: 10px;
    transition: width 0.22s ease;
  }
  .pages button[aria-current="true"]::after {
    width: 22px;
    background: var(--accent);
    opacity: 1;
  }
  .pages[data-mode="line"] {
    width: min(70%, 260px);
    margin-inline: auto;
  }
  .pages[data-mode="line"] button {
    flex: 1;
    padding-inline: 0;
  }
  .pages[data-mode="line"] button::after {
    width: 100%;
    height: 3px;
  }
  .product {
    display: flex;
    gap: 9px;
    align-items: center;
    min-width: 0;
    background: var(--paper);
    border-radius: 12px;
    color: var(--ink);
    padding: 9px 12px;
    font-size: 14px;
    font-weight: 600;
  }
  .product img {
    width: 36px;
    height: 36px;
    object-fit: cover;
    border-radius: 8px;
  }
  .product svg {
    width: 18px;
    height: 18px;
  }
  .product span {
    min-width: 0;
    flex: 1;
    overflow-wrap: anywhere;
  }
  .product small {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 6px;
    font-weight: 600;
  }
  .product del {
    opacity: 0.56;
    font-weight: 400;
    font-size: 0.88em;
    text-decoration: line-through;
  }
  .product-bar {
    padding: 7px 9px;
    gap: 8px;
  }
  .product-info {
    display: flex;
    align-items: center;
    gap: 9px;
    min-width: 0;
    flex: 1;
  }
  .add-cart {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    flex: none;
    padding: 7px 11px;
    border-radius: 9px;
    background: var(--accent);
    color: #fff;
    font-size: 12px;
    font-weight: 700;
    white-space: nowrap;
    transition:
      opacity 0.18s ease,
      background-color 0.2s ease,
      transform 0.15s ease;
  }
  .add-cart:hover:enabled {
    opacity: 0.9;
  }
  .add-cart svg {
    width: 14px;
    height: 14px;
  }
  .add-cart[data-cart="added"],
  .product.badge[data-cart="added"] {
    background: #16a34a;
    color: #fff;
  }
  .product.badge {
    position: absolute;
    inset-block-start: 10px;
    inset-inline-end: 10px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    padding: 8px;
  }
  [data-layout="circles"] .product.badge {
    inset-block-start: auto;
    inset-block-end: 0;
    inset-inline-end: 0;
    border: 1px solid #0001;
  }
  .product.card {
    margin-top: 10px;
    border: 1px solid color-mix(in srgb, var(--ink) 14%, transparent);
  }
  [data-layout="circles"] .product.card {
    padding: 6px;
    font-size: 12px;
    justify-content: center;
    text-align: center;
    flex-direction: column;
    gap: 5px;
  }
  [data-layout="circles"] .product.card .product-info :is(svg, img),
  [data-layout="circles"] .product.card > :is(svg, img) {
    display: none;
  }
  [data-layout="circles"] .product.card .add-cart {
    width: 100%;
    padding: 5px 8px;
    font-size: 11px;
  }
  .cover:has(.teaser) .play-icon {
    opacity: 0;
  }
  @container (min-width:400px) {
    .overlay-heading {
      font-size: clamp(15px, 1.85cqi, 20px);
    }
  }
  @media (hover: hover) and (prefers-reduced-motion: no-preference) {
    .cover-button:hover .still {
      transform: scale(1.055);
    }
    .cover-button:hover .play-icon {
      transform: scale(1.09);
    }
  }
  @media (min-width: 768px) {
    section {
      --cols: var(--cols-d);
      --ratio: var(--ratio-d);
      padding-block: var(--sp-top-d) var(--sp-bot-d);
    }
    header {
      margin-bottom: 26px;
    }
    .arrows {
      gap: 9px;
    }
    .arrows button {
      width: 42px;
      height: 42px;
    }
    [data-align="center"] .heading:not(:only-child) {
      max-width: calc(100% - 208px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation: none !important;
      transition: none !important;
    }
  }
`, nt = U`
  dialog {
    position: fixed;
    inset: 0;
    padding: 0;
    margin: 0;
    border: 0;
    background: #100f14e6;
    color: white;
    width: 100%;
    max-width: none;
    height: 100%;
    max-height: none;
    height: 100dvh;
    overflow: hidden;
    overscroll-behavior: contain;
  }
  dialog::backdrop {
    background: #0c0b10d9;
    backdrop-filter: blur(12px);
  }
  dialog[open] {
    animation: appear 0.18s ease-out;
  }
  @keyframes appear {
    from {
      opacity: 0;
    }
  }
  .feed {
    height: 100%;
    display: flex;
    overflow: auto;
    scrollbar-width: none;
    scroll-snap-type: x mandatory;
    overscroll-behavior: contain;
  }
  .feed::-webkit-scrollbar {
    display: none;
  }
  [data-mode="reels"] .feed {
    flex-direction: column;
    scroll-snap-type: y mandatory;
  }
  .slide {
    width: 100%;
    height: 100%;
    flex: none;
    display: grid;
    place-items: center;
    scroll-snap-align: start;
    scroll-snap-stop: always;
  }
  .stage {
    container-type: inline-size;
    background: #0c0b0d;
    color: #fff;
    isolation: isolate;
    overflow: hidden;
    border-radius: var(--radius);
    width: 100%;
    height: 100%;
    position: relative;
    --played: 0%;
    transition:
      transform 0.2s ease,
      opacity 0.2s ease;
  }
  .stage.swiping {
    transition: none;
  }
  .frame .stage,
  .inline-circles .stage {
    position: absolute;
    inset: 0;
  }
  .stage .round {
    width: 34px;
    height: 34px;
    color: white;
    flex: none;
    background: #0004;
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
  }
  .stage button:focus-visible,
  .stage a:focus-visible {
    outline-color: white;
    outline-offset: -3px;
  }
  .stage .round svg {
    width: 18px;
    height: 18px;
  }
  .surface {
    display: grid;
    place-content: center;
    justify-items: center;
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    user-select: none;
    -webkit-touch-callout: none;
    gap: 8px;
    background: linear-gradient(#0005, transparent 25% 60%, #0007);
  }
  .surface .play-icon {
    width: clamp(34px, 17cqi, 64px);
  }
  .surface [role="status"] {
    font-size: 13px;
    color: #fff;
    padding: 5px 12px;
    border-radius: 20px;
    background: #0009;
  }
  .player-top,
  .player-bottom {
    position: absolute;
    inset-inline: 0;
    display: flex;
    gap: 8px;
    align-items: center;
    justify-content: space-between;
    padding: 6px;
    pointer-events: none;
  }
  .player-top {
    top: 0;
  }
  .player-bottom {
    bottom: 0;
    flex-direction: column;
    align-items: stretch;
  }
  .stage :is(button, input, a) {
    pointer-events: auto;
  }
  .count {
    font-size: 13px;
    font-variant-numeric: tabular-nums;
    background: #0004;
    border-radius: 18px;
    padding: 4px 11px;
    backdrop-filter: blur(8px);
  }
  .segments {
    position: absolute;
    inset: calc(8px + env(safe-area-inset-top)) 14px auto;
    display: flex;
    gap: 4px;
  }
  .segments i {
    height: 3px;
    border-radius: 5px;
    flex: 1;
    overflow: hidden;
    background: #ffffff60;
  }
  .segments i::after {
    content: "";
    display: block;
    height: 100%;
    width: 0;
    background: white;
  }
  .segments .done::after {
    width: 100%;
  }
  .segments .now::after {
    width: var(--played);
  }
  .copy {
    text-shadow: 0 1px 5px #0007;
    overflow-wrap: anywhere;
  }
  .copy strong {
    font-size: clamp(20px, 5.6cqi, 28px);
    font-weight: 700;
  }
  .copy p {
    font-size: 15px;
    margin: 5px 0 0;
    line-height: 1.6;
  }
  .product.viewer {
    background: #fff;
    color: #211e23;
  }
  .controls {
    display: flex;
    align-items: center;
    gap: 4px;
    direction: ltr;
  }
  .controls .round {
    background: transparent;
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }
  .controls time {
    font:
      500 12px/1.2 system-ui,
      sans-serif;
    font-variant-numeric: tabular-nums;
    display: none;
  }
  .controls input {
    width: 0;
    min-width: 0;
    flex: 1;
    margin: 0;
    appearance: none;
    height: 28px;
    cursor: pointer;
    background: linear-gradient(to right, white var(--played), #fff6 var(--played)) center / 100%
      3px no-repeat;
  }
  .controls input::-webkit-slider-thumb {
    appearance: none;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: white;
  }
  .controls input::-moz-range-thumb {
    width: 10px;
    height: 10px;
    border: 0;
    border-radius: 50%;
    background: white;
  }
  .enlarge {
    margin-left: auto;
  }
  dialog .stage {
    border-radius: 0;
  }
  dialog .player-top {
    padding: calc(20px + env(safe-area-inset-top)) 16px 5px;
  }
  dialog .player-bottom {
    padding: 68px 20px calc(10px + env(safe-area-inset-bottom));
    gap: 12px;
    background: linear-gradient(transparent, #0a080ac9);
  }
  dialog .stage .round {
    width: 40px;
    height: 40px;
  }
  dialog .stage .round svg {
    width: 21px;
    height: 21px;
  }
  .viewer-arrows {
    display: none;
  }
  @container (min-width:250px) {
    .controls time {
      display: block;
    }
    .controls {
      gap: 9px;
    }
    .player-top,
    .player-bottom {
      padding: 10px;
    }
  }
  @container (width < 185px) {
    .stage .round {
      width: 28px;
      height: 28px;
    }
    .stage .round svg {
      width: 15px;
      height: 15px;
    }
    .frame .player-top,
    .frame .player-bottom {
      padding: 3px;
    }
    .frame .product.viewer {
      position: absolute;
      bottom: 40px;
      right: 5px;
      padding: 6px;
    }
    .frame .product.viewer :is(span, svg:last-child, .add-cart) {
      display: none;
    }
    .frame .product.viewer img {
      width: 20px;
      height: 20px;
    }
  }
  @media (min-width: 768px) {
    dialog .stage {
      width: min(56dvh, 76%);
      height: 94dvh;
      border-radius: 20px;
    }
    dialog[data-mode="lightbox"] .stage {
      width: min(78%, 1040px);
      height: min(88dvh, 860px);
    }
    .viewer-arrows {
      position: absolute;
      inset: 50% 3%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      pointer-events: none;
    }
    .viewer-arrows button {
      pointer-events: auto;
      width: 46px;
      height: 46px;
      border: 1px solid #fff5;
      background: #ffffff14;
    }
    .viewer-arrows button:enabled:hover {
      background: #ffffff38;
    }
    [data-mode="reels"] .viewer-arrows {
      inset-inline-start: auto;
      inset-inline-end: max(4%, calc(50% - 28dvh - 68px));
      flex-direction: column;
      justify-content: center;
      gap: 12px;
    }
  }
`;
var ot = Object.defineProperty, v = (n, t, e, i) => {
  for (var r = void 0, a = n.length - 1, s; a >= 0; a--)
    (s = n[a]) && (r = s(t, e, r) || r);
  return r && ot(t, e, r), r;
};
const R = class R extends J {
  constructor() {
    super(...arguments), this.clips = [], this.products = /* @__PURE__ */ new Map(), this.pending = /* @__PURE__ */ new Set(), this.visibleClips = /* @__PURE__ */ new Set(), this.seenClips = /* @__PURE__ */ new Set(), this.watchedClips = /* @__PURE__ */ new Set(), this.failedPreviews = /* @__PURE__ */ new Set(), this.cartStates = /* @__PURE__ */ new Map(), this.cartTimers = /* @__PURE__ */ new Map(), this.reducedMotion = matchMedia("(prefers-reduced-motion: reduce)"), this.resizeFrame = 0, this.previewTimer = 0, this.ignoreClick = !1, this.holdTimer = 0, this.holding = !1, this.wasPlaying = !1, this.wheelTime = -1 / 0, this.resumeTime = 0, this.page = 0, this.lastPage = 0, this.cinemaIndex = 0, this.preview = -1, this.active = -1, this.expanded = !1, this.muted = !0, this.playing = !1, this.failed = !1, this.onVisibility = () => {
      document.hidden ? (this.stopMedia(), this.clearPreviewTimer(), this.preview = -1) : this.autoPreview();
    }, this.resetPreview = () => {
      this.clearPreviewTimer(), this.preview = -1, this.autoPreview();
    };
  }
  get rtl() {
    return this._lang() === "ar";
  }
  t(t, e) {
    return this.rtl ? t : e;
  }
  get layout() {
    var t;
    return this._pickValue((t = this.config) == null ? void 0 : t.gkv_layout, "slider");
  }
  get viewer() {
    var t;
    return this._pickValue((t = this.config) == null ? void 0 : t.gkv_viewer, "reels");
  }
  get focusCards() {
    var t;
    return this.layout === "slider" && this._pickValue((t = this.config) == null ? void 0 : t.gkv_order, "flat") === "focus";
  }
  get overlay() {
    return this.active >= 0 && (this.viewer !== "inline" || this.expanded);
  }
  get reels() {
    return this.viewer === "reels";
  }
  get stories() {
    return this.viewer === "stories";
  }
  get wrap() {
    var t;
    return ((t = this.config) == null ? void 0 : t.gkv_wrap) !== !1;
  }
  get previewMode() {
    var t;
    return this._pickValue((t = this.config) == null ? void 0 : t.gkv_preview, "hover");
  }
  get player() {
    return this.renderRoot.querySelector("video.player");
  }
  get rail() {
    return this.renderRoot.querySelector(".rail");
  }
  get feed() {
    return this.renderRoot.querySelector(".feed");
  }
  get modal() {
    return this.renderRoot.querySelector("dialog");
  }
  connectedCallback() {
    super.connectedCallback(), document.addEventListener("visibilitychange", this.onVisibility), this.reducedMotion.addEventListener("change", this.resetPreview), this.hasUpdated && this.updateComplete.then(() => this.observe());
  }
  disconnectedCallback() {
    var t, e, i, r, a;
    this.stopMedia(), this.clearHold(), this.clearPreviewTimer(), this.clearCartTimers(), (t = this.modal) == null || t.close(), this.active = this.preview = -1, this.expanded = !1, (e = this.resizeObserver) == null || e.disconnect(), (i = this.visibilityObserver) == null || i.disconnect(), (r = this.loadObserver) == null || r.disconnect(), (a = this.playerVisibility) == null || a.disconnect(), document.removeEventListener("visibilitychange", this.onVisibility), this.reducedMotion.removeEventListener("change", this.resetPreview), cancelAnimationFrame(this.resizeFrame), super.disconnectedCallback();
  }
  willUpdate(t) {
    var i, r;
    if (!t.has("config")) return;
    this.stopMedia(), this.clearHold(), this.clearPreviewTimer(), this.clearCartTimers(), (i = this.modal) == null || i.close(), this.previousFocus = void 0, this.active = this.preview = -1, this.drag = void 0, this.swipeClose = void 0, this.ignoreClick = !1, this.expanded = this.playing = this.failed = !1, this.cinemaIndex = this.page = this.lastPage = 0, this.resumeTime = 0, this.seenClips.clear(), this.watchedClips.clear(), this.failedPreviews.clear(), this.cartStates.clear();
    const e = (r = this.config) == null ? void 0 : r.gkv_videos;
    this.clips = (Array.isArray(e) ? e : []).flatMap((a) => {
      var c;
      const s = _(a == null ? void 0 : a.gkv_src);
      if (!s) return [];
      const l = Z(a.gkv_product);
      return l && this._pickValue((c = this.config) == null ? void 0 : c.gkv_products, "badge") !== "none" && this.resolveProduct(l.id, l.label), [
        {
          src: s,
          product: l,
          poster: _(a.gkv_poster, !0),
          heading: this.localizedString(a.gkv_clip_name),
          details: this.localizedString(a.gkv_details),
          link: _(a.gkv_link),
          cta: this.localizedString(a.gkv_cta)
        }
      ];
    });
  }
  updated(t) {
    var e, i, r, a;
    if (t.has("config") ? (this.rail && (this.rail.scrollLeft = 0), this.observe()) : t.has("cinemaIndex") && this.observe(), t.has("active") || t.has("expanded"))
      if ((e = this.playerVisibility) == null || e.disconnect(), this.overlay && !((i = this.modal) != null && i.open) && ((r = this.modal) == null || r.showModal(), this.alignFeed()), this.active >= 0) {
        const s = this.player;
        if (!s) return;
        s.muted = this.muted, s.playbackRate = Math.min(2, Math.max(0.5, this._num((a = this.config) == null ? void 0 : a.gkv_speed, 1))), this.resumeTime && s.readyState >= 1 && (s.currentTime = this.resumeTime, this.resumeTime = 0), this.play(s), this.overlay || (this.playerVisibility = new IntersectionObserver(([l]) => {
          l.isIntersecting || s.pause();
        }), this.playerVisibility.observe(s));
      } else this.resetPreview();
  }
  async resolveProduct(t, e) {
    if (!(this.pending.has(t) || this.products.has(t))) {
      this.pending.add(t);
      try {
        this.products.set(t, await rt(t, e)), this.requestUpdate();
      } catch {
      } finally {
        this.pending.delete(t);
      }
    }
  }
  observe() {
    var e, i, r, a;
    if ((e = this.resizeObserver) == null || e.disconnect(), (i = this.visibilityObserver) == null || i.disconnect(), (r = this.loadObserver) == null || r.disconnect(), this.visibleClips.clear(), !this.isConnected || !this.clips.length) return;
    const t = this.layout === "cinema" ? this.cinemaIndex : 0;
    this.seenClips.has(t) || (this.seenClips.add(t), (a = this.clips[t]) != null && a.poster || this.requestUpdate()), this.resizeObserver = new ResizeObserver(() => {
      cancelAnimationFrame(this.resizeFrame), this.resizeFrame = requestAnimationFrame(() => {
        this.measure(), this.alignFeed();
      });
    }), this.resizeObserver.observe(this), this.rail && this.resizeObserver.observe(this.rail), this.measure(), this.loadObserver = new IntersectionObserver(
      (s) => {
        var c, h;
        let l = !1;
        for (const p of s) {
          if (!p.isIntersecting) continue;
          const u = Number(p.target.dataset.index);
          (c = this.loadObserver) == null || c.unobserve(p.target), this.seenClips.has(u) || (this.seenClips.add(u), (h = this.clips[u]) != null && h.poster || (l = !0));
        }
        l && this.requestUpdate();
      },
      { root: this.rail ?? null, rootMargin: this.rail ? "0px 80px" : "200px 0px" }
    ), this.visibilityObserver = new IntersectionObserver(
      (s) => {
        for (const l of s) {
          const c = Number(l.target.dataset.index);
          l.isIntersecting && l.intersectionRatio >= 0.35 ? this.visibleClips.add(c) : (this.visibleClips.delete(c), this.preview === c && (this.preview = -1));
        }
        this.autoPreview();
      },
      { threshold: [0, 0.35] }
    ), this.renderRoot.querySelectorAll(".tile, .filmstrip button").forEach((s) => {
      var c, h;
      s.classList.contains("tile") && ((c = this.visibilityObserver) == null || c.observe(s));
      const l = Number(s.dataset.index);
      this.seenClips.has(l) || (h = this.loadObserver) == null || h.observe(s);
    });
  }
  clearPreviewTimer() {
    window.clearTimeout(this.previewTimer), this.previewTimer = 0;
  }
  clearCartTimers() {
    for (const t of this.cartTimers.values()) window.clearTimeout(t);
    this.cartTimers.clear();
  }
  stopMedia() {
    var t;
    (t = this.renderRoot) == null || t.querySelectorAll("video").forEach((e) => e.pause());
  }
  autoPreview(t = !1) {
    if (this.clearPreviewTimer(), this.active >= 0 || document.hidden || this.reducedMotion.matches || this.previewMode !== "auto")
      return;
    const e = [...this.visibleClips].filter((i) => !this.failedPreviews.has(i)).sort((i, r) => i - r);
    if (!e.length) {
      this.preview = -1;
      return;
    }
    if (!t && e.includes(this.preview)) {
      e.length > 1 && this.scheduleNextPreview();
      return;
    }
    this.preview = e.find((i) => i > this.preview) ?? e[0], e.length > 1 && this.scheduleNextPreview();
  }
  scheduleNextPreview() {
    this.clearPreviewTimer(), this.previewTimer = window.setTimeout(() => this.autoPreview(!0), 5e3);
  }
  onTeaserError(t) {
    this.failedPreviews.add(t), this.previewMode === "auto" ? this.autoPreview(!0) : this.preview === t && (this.preview = -1);
  }
  hover(t, e) {
    this.active < 0 && t.pointerType === "mouse" && !this.reducedMotion.matches && this.previewMode === "hover" && (this.preview = e);
  }
  step() {
    const t = this.rail, e = t == null ? void 0 : t.querySelector(".tile");
    return !t || !e ? 1 : parseFloat(getComputedStyle(e).width) + (parseFloat(getComputedStyle(t).columnGap) || 0);
  }
  measure() {
    const t = this.rail;
    if (!t) return;
    const e = t.scrollWidth - t.clientWidth;
    this.lastPage = e > 1 ? Math.ceil((e - 1) / this.step()) : 0, this.page = Math.min(this.page, this.lastPage), this.railScroll();
  }
  railScroll() {
    const t = this.rail;
    if (!t || !this.lastPage) return;
    const e = Math.abs(t.scrollLeft), i = t.scrollWidth - t.clientWidth;
    this.page = e >= i - 1 ? this.lastPage : Math.round(e / this.step());
  }
  moveRail(t, e = !1) {
    var i;
    if (this.layout === "cinema") {
      if (this.active >= 0) return this.selectClip(t);
      this.cinemaIndex = t, this.ensureThumb();
      return;
    }
    (i = this.rail) == null || i.scrollTo({
      left: (this.rtl ? -1 : 1) * t * this.step(),
      behavior: e || this.reducedMotion.matches ? "instant" : "smooth"
    });
  }
  ensureThumb() {
    const t = this.renderRoot.querySelector(".filmstrip"), e = t == null ? void 0 : t.children[this.cinemaIndex];
    !t || !e || t.scrollBy({
      left: e.getBoundingClientRect().left - t.getBoundingClientRect().left - (t.clientWidth - e.clientWidth) / 2,
      behavior: this.reducedMotion.matches ? "instant" : "smooth"
    });
  }
  startDrag(t) {
    this.ignoreClick = !1, !(t.pointerType !== "mouse" || t.button !== 0 || !this.rail || this.active >= 0) && (this.drag = { id: t.pointerId, origin: t.clientX, left: this.rail.scrollLeft, dragged: !1 });
  }
  dragRail(t) {
    const e = this.rail, i = this.drag;
    if (!e || !i || !t.buttons || t.pointerId !== i.id) return;
    const r = i.origin - t.clientX;
    Math.abs(r) < 5 && !i.dragged || (i.dragged || (e.setPointerCapture(t.pointerId), e.classList.add("dragging"), i.dragged = this.ignoreClick = !0), e.scrollLeft = i.left + r);
  }
  endDrag() {
    var t;
    (t = this.drag) != null && t.dragged && this.rail && (this.rail.classList.remove("dragging"), this.railScroll(), this.moveRail(this.page)), this.drag = void 0;
  }
  async play(t) {
    if (!(document.hidden || !t.isConnected))
      try {
        await t.play();
      } catch (e) {
        if (t !== this.player) return;
        if (e instanceof DOMException && e.name === "NotAllowedError" && !t.muted) {
          t.muted = this.muted = !0;
          try {
            await t.play();
          } catch {
          }
        }
        this.playing = !t.paused;
      }
  }
  openClip(t, e) {
    var i;
    if (e.detail && this.ignoreClick) {
      this.ignoreClick = !1;
      return;
    }
    this.previousFocus = e.currentTarget, this.wheelTime = -1 / 0, this.muted = ((i = this.config) == null ? void 0 : i.gkv_silent) !== !1, this.selectClip(t);
  }
  selectClip(t) {
    var e;
    this.active !== t && (this.clearHold(), this.clearPreviewTimer(), this.stopMedia(), this.playing = this.failed = !1, this.resumeTime = 0, this.preview = -1, this.watchedClips.add(t), this.active = t, this.layout === "cinema" && (this.cinemaIndex = t, this.ensureThumb()), !this.overlay && this.layout !== "cinema" && (this.layout !== "grid" && this.moveRail(Math.min(t, this.lastPage)), this.layout === "grid" && ((e = this.renderRoot.querySelectorAll(".tile")[t]) == null || e.scrollIntoView({
      block: "nearest",
      behavior: this.reducedMotion.matches ? "instant" : "smooth"
    }))));
  }
  expand() {
    var t;
    this.resumeTime = ((t = this.player) == null ? void 0 : t.currentTime) ?? 0, this.stopMedia(), this.expanded = !0;
  }
  closePlayer() {
    var e;
    if (this.active < 0) return;
    this.clearHold(), this.stopMedia(), (e = this.modal) == null || e.close(), this.playing = this.failed = this.expanded = !1, this.resumeTime = 0, this.swipeClose = void 0, this.active = -1;
    const t = this.previousFocus;
    this.previousFocus = void 0, this.updateComplete.then(() => {
      const i = t != null && t.isConnected ? t : this.renderRoot.querySelector(".cover-button");
      i == null || i.focus({ preventScroll: !0 });
    });
  }
  togglePlayback() {
    const t = this.player;
    t && (this.failed && (this.failed = !1, t.load()), t.paused ? this.play(t) : t.pause());
  }
  mute() {
    this.player && (this.player.muted = this.muted = !this.muted);
  }
  atLimit(t, e, i) {
    return !this.wrap && (t + i < 0 || t + i > e);
  }
  change(t) {
    const e = this.clips.length - 1;
    if (!e || this.atLimit(this.active, e, t)) return;
    const i = (this.active + t + e + 1) % (e + 1), r = Math.abs(this.active - i) === 1;
    this.overlay && this.feed && r && !this.reducedMotion.matches ? this.scrollFeed(i, "smooth") : (this.selectClip(i), this.alignFeed());
  }
  scrollFeed(t, e) {
    const i = this.feed;
    i && i.scrollTo({
      top: this.reels ? t * i.clientHeight : 0,
      left: this.reels ? 0 : (this.rtl ? -1 : 1) * t * i.clientWidth,
      behavior: e
    });
  }
  alignFeed() {
    this.overlay && this.scrollFeed(this.active, "instant");
  }
  feedScroll() {
    const t = this.feed;
    if (!(t != null && t.clientHeight) || !this.overlay) return;
    const e = this.reels ? t.scrollTop / t.clientHeight : Math.abs(t.scrollLeft) / t.clientWidth, i = Math.max(0, Math.min(this.clips.length - 1, Math.round(e)));
    i !== this.active && this.selectClip(i);
  }
  wheel(t) {
    if (t.ctrlKey || Math.abs(t.deltaX) > Math.abs(t.deltaY) || !t.deltaY || (t.preventDefault(), Math.abs(t.deltaY) < 4 && !t.deltaMode)) return;
    const e = performance.now();
    e - this.wheelTime > 360 && (this.change(t.deltaY > 0 ? 1 : -1), this.wheelTime = e);
  }
  onEnd() {
    var e;
    const t = this._pickValue((e = this.config) == null ? void 0 : e.gkv_ending, "next");
    t === "repeat" || t === "next" && this.clips.length === 1 && this.wrap ? this.player && (this.player.currentTime = 0, this.play(this.player)) : t === "next" && this.change(1);
  }
  hold(t) {
    !this.stories || t.button !== 0 || (this.clearHold(), this.holdTimer = window.setTimeout(() => {
      var e;
      this.holding = !0, this.wasPlaying = this.playing, (e = this.player) == null || e.pause();
    }, 220));
  }
  clearHold() {
    window.clearTimeout(this.holdTimer), this.holding = this.wasPlaying = !1;
  }
  releaseHold(t) {
    window.clearTimeout(this.holdTimer), this.holding && this.wasPlaying && this.player && this.play(this.player), this.wasPlaying = !1, t.type === "pointercancel" && (this.holding = !1);
  }
  tap(t) {
    if (this.holding) {
      this.clearHold();
      return;
    }
    if (!this.stories || !t.detail || this.clips.length === 1) return this.togglePlayback();
    const e = t.currentTarget.getBoundingClientRect(), i = (t.clientX - e.left) / e.width;
    if (i > 0.35 && i < 0.65) return this.togglePlayback();
    this.change(i < 0.5 === this.rtl ? 1 : -1);
  }
  keyPress(t) {
    if (this.active < 0 || t.altKey || t.metaKey || t.ctrlKey) return;
    const e = t.target;
    if (!(e.matches("input") && t.key !== "Escape")) {
      switch (t.key) {
        case "Escape":
          this.closePlayer();
          break;
        case "ArrowDown":
          this.change(1);
          break;
        case "ArrowUp":
          this.change(-1);
          break;
        case "ArrowLeft":
          this.change(this.rtl ? 1 : -1);
          break;
        case "ArrowRight":
          this.change(this.rtl ? -1 : 1);
          break;
        case "m":
        case "M":
          this.mute();
          break;
        case " ":
          if (e.matches("button,a")) return;
          this.togglePlayback();
          break;
        default:
          return;
      }
      t.preventDefault(), t.stopPropagation();
    }
  }
  onMetadata(t) {
    const e = t.currentTarget;
    e === this.player && this.resumeTime > 0 && Number.isFinite(e.duration) && (e.currentTime = Math.min(this.resumeTime, Math.max(0, e.duration - 0.1)), this.resumeTime = 0), this.progress(t);
  }
  progress(t) {
    const e = t.currentTarget;
    if (e !== this.player) return;
    const i = e.currentTime, r = e.duration, a = r > 0 ? i / r : 0, s = e.parentElement, l = s.querySelector("input");
    l && (l.value = String(a * 1e3), l.setAttribute("aria-valuetext", T(i) + " / " + T(r))), s.style.setProperty("--played", 100 * a + "%");
    const c = s.querySelector("time");
    c && (c.textContent = T(i) + " / " + T(r));
  }
  seek(t) {
    const e = this.player;
    e && Number.isFinite(e.duration) && (e.currentTime = e.duration * t.target.valueAsNumber / 1e3);
  }
  arrow(t, e = !1) {
    const i = t > 0, a = e && this.reels ? i ? "down" : "up" : i === this.rtl ? "left" : "right";
    return m(a);
  }
  arrows(t, e, i = !1) {
    var a;
    const r = ((a = this.config) == null ? void 0 : a.gkv_arrows) !== !1;
    return !e || !r ? d : o`<div class=${i ? "viewer-arrows" : "arrows"}>
      ${[-1, 1].map(
      (s) => o`<button
            type="button"
            class="round"
            ?disabled=${this.atLimit(t, e, s)}
            aria-label=${s === 1 ? this.t("المقطع التالي", "Next video") : this.t("المقطع السابق", "Previous video")}
            @click=${() => i ? this.change(s) : this.moveRail((t + s + e + 1) % (e + 1))}
          >
            ${this.arrow(s, i)}
          </button>`
    )}
    </div>`;
  }
  pagination(t, e) {
    var r;
    const i = this._pickValue((r = this.config) == null ? void 0 : r.gkv_pagination, "dots");
    return !e || i === "none" ? d : o`<div class="pages" data-mode=${i}>
      ${Array.from(
      { length: e + 1 },
      (a, s) => o`<button
            type="button"
            aria-label=${this.t("الانتقال إلى ", "Go to ") + (s + 1)}
            aria-current=${s === t ? "true" : "false"}
            @click=${() => this.moveRail(s)}
          ></button>`
    )}
    </div>`;
  }
  async addToCart(t, e, i) {
    var s, l, c, h;
    if (i.preventDefault(), i.stopPropagation(), this.cartStates.get(t) === "loading") return;
    const r = A(), a = ((s = r == null ? void 0 : r.cart) == null ? void 0 : s.addItem) ?? ((c = (l = r == null ? void 0 : r.cart) == null ? void 0 : l.api) == null ? void 0 : c.addItem);
    if (typeof a != "function") {
      (h = this.player) == null || h.pause(), e && (window.location.href = e);
      return;
    }
    this.cartStates.set(t, "loading"), this.requestUpdate();
    try {
      await a.call(r.cart, { id: t, quantity: 1 }), this.cartStates.set(t, "added"), this.requestUpdate();
      const p = this.cartTimers.get(t);
      p && window.clearTimeout(p), this.cartTimers.set(
        t,
        window.setTimeout(() => {
          this.cartStates.delete(t), this.cartTimers.delete(t), this.requestUpdate();
        }, 2200)
      );
    } catch {
      this.cartStates.delete(t), this.requestUpdate();
    }
  }
  productLink(t, e) {
    var b, M, $;
    const i = this._pickValue((b = this.config) == null ? void 0 : b.gkv_products, "badge");
    if (i === "none" || e !== "viewer" && i !== e) return d;
    const r = t.product ? this.products.get(t.product.id) : void 0, a = t.link || _(r == null ? void 0 : r.url) || (t.product ? "/p" + t.product.id : "");
    if (!a) return d;
    const s = t.cta || (r == null ? void 0 : r.name) || ((M = t.product) == null ? void 0 : M.label) || (t.product ? this.t("تسوّق المنتج", "Shop product") : this.t("اكتشف المزيد", "Explore")), l = r ? j(r.sale ?? r.regular, r.currency) : "", c = r != null && r.onSale && r.sale !== void 0 && r.regular !== void 0 ? j(r.regular, r.currency) : "", h = _(r == null ? void 0 : r.image, !0), u = this._pickValue(($ = this.config) == null ? void 0 : $.gkv_product_action, "view") === "cart" && !!t.product, g = t.product ? this.cartStates.get(t.product.id) : void 0;
    if (e === "badge" && u) {
      const y = g === "added" ? this.t("تمت الإضافة للسلة", "Added to cart") : this.t("أضف للسلة: ", "Add to cart: ") + s;
      return o`<button
        type="button"
        class="product badge"
        data-cart=${g ?? "idle"}
        ?disabled=${g === "loading"}
        aria-label=${y}
        @click=${(w) => this.addToCart(t.product.id, a, w)}
      >
        ${m(g === "added" ? "check" : "bag")}
      </button>`;
    }
    const k = l ? o`<small><span>${l}</span>${c ? o`<del>${c}</del>` : d}</small>` : d;
    if (u && e !== "badge") {
      const y = g === "added" ? this.t("تمت الإضافة", "Added") : g === "loading" ? "..." : this.t("أضف للسلة", "Add");
      return o`<div class=${"product product-bar " + e}>
        <a
          class="product-info"
          aria-label=${s}
          href=${a}
          @click=${() => {
        var w;
        return (w = this.player) == null ? void 0 : w.pause();
      }}
        >
          ${h ? o`<img src=${h} loading="lazy" alt="" />` : m("bag")}
          <span>${s}${k}</span>
        </a>
        <button
          type="button"
          class="add-cart"
          data-cart=${g ?? "idle"}
          ?disabled=${g === "loading"}
          aria-label=${this.t("أضف للسلة: ", "Add to cart: ") + s}
          @click=${(w) => this.addToCart(t.product.id, a, w)}
        >
          ${g === "added" ? m("check") : d}${y}
        </button>
      </div>`;
    }
    return o`<a
      class=${"product " + e}
      aria-label=${s}
      href=${a}
      @click=${() => {
      var y;
      return (y = this.player) == null ? void 0 : y.pause();
    }}
    >
      ${h && e !== "badge" ? o`<img src=${h} loading="lazy" alt="" />` : m("bag")}
      ${e === "badge" ? d : o`<span>${s}${k}</span>${this.arrow(1)}`}
    </a>`;
  }
  poster(t, e, i = !1, r = -1) {
    return t.poster ? o`${e === "blur" ? o`<img class="blur" draggable="false" alt="" loading="lazy" src=${t.poster} />` : d}
      <img
        class="still"
        alt=""
        draggable="false"
        loading="lazy"
        src=${t.poster}
        @error=${() => {
      t.poster = "", this.requestUpdate();
    }}
      />` : i ? d : r >= 0 && !this.seenClips.has(r) ? d : o`<video
        class="still"
        aria-hidden="true"
        playsinline
        muted
        preload="metadata"
        src=${t.src.includes("#") ? t.src : t.src + "#t=0.1"}
      ></video>`;
  }
  tile(t, e) {
    var u, g, k;
    const i = this.layout === "circles", r = this._pickValue((u = this.config) == null ? void 0 : u.gkv_captions, "overlay"), a = this._pickValue((g = this.config) == null ? void 0 : g.gkv_cover_fit, "cover"), s = this._pickValue((k = this.config) == null ? void 0 : k.gkv_play_icon, "glass"), l = !this.overlay && this.active === e && !i, c = l ? d : this.productLink(t, "badge"), h = r === "below" || i && r !== "none", p = t.heading || this.t("مقطع ", "Video ") + (e + 1);
    return o`<article
      class="tile"
      data-index=${e}
      ?data-focus=${this.focusCards && e === this.page}
      ?data-active=${e === this.active}
      ?data-watched=${this.watchedClips.has(e)}
      @pointerenter=${(b) => this.hover(b, e)}
      @pointerleave=${() => {
      this.previewMode === "hover" && this.preview === e && (this.preview = -1);
    }}
    >
      <div class="frame">
        ${l ? this.stage(t, e) : o`<button
                class="cover-button"
                type="button"
                aria-label=${this.t("تشغيل ", "Play ") + p}
                @click=${(b) => this.openClip(e, b)}
              >
                <span class="cover" data-fit=${a}>
                  ${this.poster(t, a, !1, e)}
                  ${this.preview === e ? o`<video
                          class="teaser"
                          playsinline
                          muted
                          .muted=${!0}
                          autoplay
                          ?loop=${this.previewMode === "hover" || this.visibleClips.size === 1}
                          @ended=${() => this.autoPreview(!0)}
                          @error=${() => this.onTeaserError(e)}
                          src=${t.src}
                        ></video>` : d}
                  ${!i && s !== "none" ? o`<span class="play-icon" data-icon=${s}>${m("play")}</span>` : d}
                  ${!i && r === "overlay" && t.heading ? o`<span class="overlay-heading">${t.heading}</span>` : d}
                </span>
              </button>`}
        ${c}
      </div>
      ${h && t.heading ? o`<div class="below">${t.heading}</div>` : d}
      ${this.productLink(t, "card")}
    </article>`;
  }
  gallery() {
    if (this.layout === "cinema") {
      const e = this.cinemaIndex;
      return o`<div class="cinema">
        ${this.tile(this.clips[e], e)}
        ${this.clips.length > 1 ? o`<div class="filmstrip">
                ${this.clips.map(
        (i, r) => o`<button
                      type="button"
                      data-index=${r}
                      aria-pressed=${r === e ? "true" : "false"}
                      aria-label=${i.heading || this.t("المقطع ", "Video ") + (r + 1)}
                      @click=${() => this.moveRail(r)}
                    >
                      ${this.poster(i, "cover", !1, r)}
                    </button>`
      )}
              </div>` : d}
      </div>`;
    }
    const t = this.layout === "grid";
    return o`<div
        class=${t ? "grid" : "rail"}
        ?data-focus=${this.focusCards}
        @scroll=${this.railScroll}
        @pointerdown=${this.startDrag}
        @pointermove=${this.dragRail}
        @pointerup=${this.endDrag}
        @pointercancel=${this.endDrag}
        @lostpointercapture=${this.endDrag}
      >
        ${this.clips.map((e, i) => this.tile(e, i))}
      </div>
      ${this.layout === "circles" && !this.overlay && this.active >= 0 ? o`<div class="inline-circles">
              ${this.stage(this.clips[this.active], this.active)}
            </div>` : d}`;
  }
  styleVars() {
    const t = this.config, e = Math.min(3, Math.max(1, Math.round(this._num(t.gkv_columns, 2)))), r = this._pickValue(t.gkv_columns_desktop, "inherit") === "inherit" ? e : Math.min(6, Math.max(1, Math.round(this._num(t.gkv_columns_desktop, e)))), a = H(this._pickValue(t.gkv_ratio, "2/3"), "2/3"), s = this._pickValue(t.gkv_ratio_desktop, "inherit"), l = s === "inherit" ? a : H(s, a), c = (h, p, u) => Math.max(p, Math.min(u, h)) + "px";
    return [
      ...Q(t, this._pickValue),
      "--cols-m:" + e,
      "--cols-d:" + r,
      "--ratio-m:" + a,
      "--ratio-d:" + l,
      "--gap:" + c(this._num(t.gkv_gap, 12), 0, 32),
      "--radius:" + c(this._num(t.gkv_radius, 18), 0, 40),
      "--size:" + c(this._num(t.gkv_diameter, 104), 64, 164),
      "--focus-width:" + c(this._num(t.gkv_focus_width, 276), 160, 500),
      "--ink:" + z(t.gkv_foreground, "#221D2C"),
      "--paper:" + z(t.gkv_background, "#FFFFFF"),
      "--accent:" + z(t.gkv_accent, "#6544E8")
    ].join(";");
  }
  stage(t, e) {
    var c, h;
    const i = this._pickValue((c = this.config) == null ? void 0 : c.gkv_fit, "auto"), r = i === "auto" ? this.stories || this.reels ? "cover" : "contain" : i, a = t.heading || this.t("مقطع ", "Video ") + (e + 1), s = this.failed ? this.t("إعادة المحاولة", "Retry") : this.playing ? this.t("إيقاف مؤقت", "Pause") : this.t("تشغيل", "Play"), l = ((h = this.config) == null ? void 0 : h.gkv_progress) !== !1;
    return X(
      e,
      o`<div class="stage" data-fit=${r}>
        ${r === "blur" && t.poster ? o`<img class="blur" src=${t.poster} alt="" />` : d}
        <video
          class="player"
          playsinline
          preload="auto"
          aria-label=${a}
          poster=${t.poster || d}
          src=${t.src}
          .muted=${this.muted}
          @playing=${() => {
        this.playing = !0, this.failed = !1;
      }}
          @pause=${(p) => {
        p.target === this.player && (this.playing = !1);
      }}
          @error=${(p) => {
        p.target === this.player && (this.playing = !1, this.failed = !0);
      }}
          @ended=${this.onEnd}
          @timeupdate=${this.progress}
          @loadedmetadata=${this.onMetadata}
        ></video>
        <button
          class="surface"
          type="button"
          aria-label=${s}
          @pointerdown=${this.hold}
          @pointerup=${this.releaseHold}
          @pointercancel=${this.releaseHold}
          @pointerleave=${this.releaseHold}
          @contextmenu=${(p) => {
        this.stories && p.preventDefault();
      }}
          @click=${this.tap}
        >
          ${this.playing ? d : o`<span class="play-icon">${m(this.failed ? "retry" : "play")}</span>`}
          ${this.failed ? o`<span role="status">${this.t("تعذّر تشغيل الفيديو", "Video unavailable")}</span>` : d}
        </button>
        ${this.stories && l ? o`<div class="segments" aria-hidden="true">
                ${this.clips.map((p, u) => o`<i class=${u < e ? "done" : u === e ? "now" : ""}></i>`)}
              </div>` : d}
        <div class="player-top">
          <button
            type="button"
            class="round dismiss"
            aria-label=${this.t("إغلاق", "Close")}
            @click=${this.closePlayer}
          >
            ${m("close")}
          </button>
          ${this.overlay ? o`<span class="count" dir="ltr">${e + 1} / ${this.clips.length}</span>` : d}
          <button
            type="button"
            class="round sound"
            aria-label=${this.muted ? this.t("تشغيل الصوت", "Unmute") : this.t("كتم الصوت", "Mute")}
            @click=${this.mute}
          >
            ${m(this.muted ? "mute" : "sound")}
          </button>
        </div>
        <div class="player-bottom">
          ${this.overlay ? o`<div class="copy" aria-live="polite">
                  ${t.heading ? o`<strong>${t.heading}</strong>` : d}
                  ${t.details ? o`<p>${t.details}</p>` : d}
                </div>` : d}
          ${this.productLink(t, "viewer")}
          <div class="controls">
            <button
              type="button"
              class="round play"
              @click=${this.togglePlayback}
              aria-label=${s}
            >
              ${m(this.playing ? "pause" : "play")}
            </button>
            ${l ? o`<time dir="ltr">0:00 / 0:00</time>
                    <input
                      type="range"
                      aria-label=${this.t("تقدّم الفيديو", "Seek")}
                      dir="ltr"
                      min="0"
                      max="1000"
                      value="0"
                      @input=${this.seek}
                    />` : d}
            ${this.overlay ? d : o`<button
                    type="button"
                    class="round enlarge"
                    @click=${this.expand}
                    aria-label=${this.t("تكبير المشغّل", "Expand player")}
                  >
                    ${m("expand")}
                  </button>`}
          </div>
        </div>
      </div>`
    );
  }
  onSwipeStart(t) {
    if (this.reels || t.touches.length !== 1) return;
    const e = t.touches[0];
    this.swipeClose = { x: e.clientX, y: e.clientY, active: !1, dy: 0 };
  }
  onSwipeMove(t) {
    const e = this.swipeClose;
    if (!e || this.reels || t.touches.length !== 1) return;
    const i = t.touches[0], r = i.clientX - e.x, a = i.clientY - e.y;
    if (!e.active)
      if (a > 14 && a > Math.abs(r) * 1.4)
        e.active = !0, this.clearHold();
      else if (Math.abs(r) > 14 || a < -10) {
        this.swipeClose = void 0;
        return;
      } else return;
    e.dy = Math.max(0, a);
    const s = this.renderRoot.querySelector("dialog .stage:not(.ghost)");
    s && (s.classList.add("swiping"), s.style.transform = `translateY(${e.dy}px) scale(${Math.max(0.88, 1 - e.dy / 900)})`, s.style.opacity = String(Math.max(0.45, 1 - e.dy / 500)));
  }
  onSwipeEnd() {
    const t = this.swipeClose;
    this.swipeClose = void 0;
    const e = this.renderRoot.querySelector("dialog .stage:not(.ghost)");
    e && (e.classList.remove("swiping"), e.style.transform = "", e.style.opacity = ""), t != null && t.active && t.dy > 90 && this.closePlayer();
  }
  dialog() {
    return this.overlay ? o`<dialog
      aria-label=${this.t("مشغّل الفيديو", "Video player")}
      data-mode=${this.expanded ? "lightbox" : this.viewer}
      @cancel=${(t) => {
      t.preventDefault(), this.closePlayer();
    }}
      @touchstart=${this.onSwipeStart}
      @touchmove=${this.onSwipeMove}
      @touchend=${this.onSwipeEnd}
      @touchcancel=${this.onSwipeEnd}
    >
      <div class="feed" @scroll=${this.feedScroll} @wheel=${this.wheel}>
        ${this.clips.map(
      (t, e) => o`<div
              class="slide"
              ?inert=${e !== this.active}
              @click=${(i) => {
        i.target === i.currentTarget && this.closePlayer();
      }}
            >
              ${e === this.active ? this.stage(t, e) : Math.abs(e - this.active) === 1 ? o`<div class="stage ghost">${this.poster(t, "cover", !0)}</div>` : d}
            </div>`
    )}
      </div>
      ${this.arrows(this.active, this.clips.length - 1, !0)}
    </dialog>` : d;
  }
  render() {
    if (!this.config || !this.clips.length) return d;
    const t = this.config, e = this.localizedString(t.gkv_title), i = this.localizedString(t.gkv_tagline), r = this.layout === "cinema", a = r ? this.cinemaIndex : this.page, s = r ? this.clips.length - 1 : this.lastPage, l = this.arrows(a, s);
    return o`<section
      dir=${this.rtl ? "rtl" : "ltr"}
      style=${this.styleVars()}
      data-layout=${this.layout}
      data-ring=${this._pickValue(t.gkv_ring, "gradient")}
      data-align=${this._pickValue(t.gkv_alignment, "start")}
      @keydown=${this.keyPress}
      aria-label=${e || this.t("معرض الفيديو", "Video gallery")}
    >
      <div class="wrap">
        ${e || i || l !== d ? o`<header>
                <div class="heading">
                  ${i ? o`<div class="tagline">${i}</div>` : d}
                  ${e ? o`<h2>${e}</h2>` : d}
                </div>
                ${l}
              </header>` : d}
        ${this.gallery()} ${this.pagination(a, s)}
      </div>
      ${this.dialog()}
    </section>`;
  }
};
R.styles = [st, nt];
let f = R;
v([
  K({ type: Object })
], f.prototype, "config");
v([
  x()
], f.prototype, "page");
v([
  x()
], f.prototype, "lastPage");
v([
  x()
], f.prototype, "cinemaIndex");
v([
  x()
], f.prototype, "preview");
v([
  x()
], f.prototype, "active");
v([
  x()
], f.prototype, "expanded");
v([
  x()
], f.prototype, "muted");
v([
  x()
], f.prototype, "playing");
v([
  x()
], f.prototype, "failed");
typeof f < "u" && f.registerSallaComponent("salla-video-gallery");
export {
  f as default
};
