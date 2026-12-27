import { html, nothing, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";
import { GrowthElement } from "../../shared/growth-element";
import { resolveSectionSpacing } from "../../shared/section-spacing";
import type {
  InteractiveProductConfig,
  Hotspot,
  InteractiveTheme,
  HotspotSize,
  DetailImageAspect,
  CardSize,
  DetailMediaWidth,
  ContentAlign,
  AutoplayDelay,
  HeaderLayout,
  NavStyle,
  MobileCardLayout,
} from "./types";
import { interactiveProductStyles } from "./style";

/**
 * <growth-interactive-product> — Interactive Product (المنتج التفاعلي)
 * Part of the Growth Kit bundle for Salla Twilight.
 *
 * A large product image overlaid with numbered, interactive hotspots. Selecting
 * a hotspot — or navigating via card controls, swipe gestures, or keyboard
 * arrows — reveals that feature's image, title and description with a smooth
 * transition and an active highlight on the chosen marker.
 *
 *   • Editable hotspot positions: each marker is placed by x/y percentage of the
 *     image box (RTL-safe, since the coordinates track the photo, not the text).
 *   • Per-hotspot image + title + description.
 *   • Top centered or side-aligned desktop header layout.
 *   • Stacked or compact horizontal mobile card layout.
 *   • Classic numbered pills or modern controls bar (counter + track + arrows).
 *   • Optional full-bleed feature media across all card sizes, zoom lightbox,
 *     and soft stage-edge fade.
 *   • Light/dark palette presets with full colour overrides.
 *
 * RTL-first and mobile-first throughout; respects prefers-reduced-motion.
 */
export default class GrowthInteractiveProduct extends GrowthElement {
  static styles = interactiveProductStyles;

  @property({ type: Object })
  config?: InteractiveProductConfig;

  /** Index of the currently revealed hotspot. */
  @state() private _active = 0;
  /** Entrance gate. */
  @state() private _animState: "ready" | "in" = "ready";
  /** Zoom lightbox visibility. */
  @state() private _zoomOpen = false;

  private _autoplayTimer: number | null = null;
  private _interactionPaused = false;
  /** Last index the detail card rendered, so we only replay the fade on change. */
  private _lastRenderedActive = 0;
  private _io: IntersectionObserver | null = null;
  private _swipeStart: { x: number; y: number } | null = null;

  // ------------------------------------------------------------
  // Value helpers
  // ------------------------------------------------------------

  private _clampPct(val: unknown, fallback: number): number {
    const n = this._num(val, fallback);
    return Math.max(0, Math.min(100, n));
  }

  private _pad2(n: number): string {
    return n < 10 ? `0${n}` : String(n);
  }

  // ------------------------------------------------------------
  // Hotspots
  // ------------------------------------------------------------

  /** Hotspots that carry renderable feature content (image/title/description). */
  private _hotspots(): Hotspot[] {
    const list = this.config?.hotspots;
    if (!Array.isArray(list)) return [];
    return list.filter(
      (h) =>
        !!h &&
        typeof h === "object" &&
        (!!h.image ||
          !!this.localizedString(h.title) ||
          !!this.localizedString(h.description))
    );
  }

  /** Clamp the active index against the current hotspot count. */
  private _activeIndex(total: number): number {
    if (total <= 0) return 0;
    return Math.max(0, Math.min(total - 1, this._active));
  }

  /** Resolve a marker position, falling back to a tidy staggered layout. */
  private _pos(h: Hotspot, i: number): { x: number; y: number } {
    const hasX = h.x !== undefined && h.x !== null && h.x !== "";
    const hasY = h.y !== undefined && h.y !== null && h.y !== "";
    const fallbackX = 20 + (i % 4) * 20; // 20 / 40 / 60 / 80 …
    const fallbackY = 25 + Math.floor(i / 4) * 25;
    return {
      x: this._clampPct(h.x, hasX ? 50 : fallbackX),
      y: this._clampPct(h.y, hasY ? 50 : fallbackY),
    };
  }

  private _setActive(index: number) {
    const total = this._hotspots().length;
    if (total === 0) return;
    const next = Math.max(0, Math.min(total - 1, index));
    if (next === this._active) return;
    this._active = next;
  }

  private _step(delta: number) {
    const total = this._hotspots().length;
    if (total < 2) return;
    const cur = this._activeIndex(total);
    this._active = (cur + delta + total) % total;
  }

  // ------------------------------------------------------------
  // Touch swipe & keyboard navigation
  // ------------------------------------------------------------

  private _onTouchStart = (e: TouchEvent) => {
    this._swipeStart =
      e.touches.length === 1
        ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
        : null;
  };

  private _onTouchEnd = (e: TouchEvent) => {
    const start = this._swipeStart;
    this._swipeStart = null;
    if (!start || e.changedTouches.length === 0) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      // RTL: dragging right-to-left retreats or dragging left-to-right advances.
      const dir = this._lang() === "en" ? -1 : 1;
      this._step(dx > 0 ? dir : -dir);
    }
  };

  private _onKeyDown = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const total = this._hotspots().length;
    if (total < 2) return;
    e.preventDefault();
    const isRtl = this._lang() !== "en";
    const delta =
      e.key === "ArrowLeft" ? (isRtl ? 1 : -1) : isRtl ? -1 : 1;
    this._step(delta);

    // Keep keyboard focus synchronized when stepping from a hotspot marker.
    const focused = this.shadowRoot?.activeElement as HTMLElement | null;
    if (focused?.classList.contains("ip-hotspot")) {
      const nextIdx = this._activeIndex(total);
      void this.updateComplete.then(() => {
        const markers = this.renderRoot.querySelectorAll<HTMLButtonElement>(
          ".ip-hotspot"
        );
        markers[nextIdx]?.focus({ preventScroll: true });
      });
    }
  };

  // ------------------------------------------------------------
  // Zoom lightbox
  // ------------------------------------------------------------

  private _openZoom() {
    this._zoomOpen = true;
    this._pauseInteraction();
    void this.updateComplete.then(() => {
      const dlg = this.renderRoot.querySelector<HTMLDialogElement>(
        ".ip-lightbox"
      );
      if (dlg && !dlg.open) {
        try {
          dlg.showModal();
        } catch {
          dlg.setAttribute("open", "");
        }
      }
    });
  }

  private _closeZoom = () => {
    const dlg = this.renderRoot.querySelector<HTMLDialogElement>(
      ".ip-lightbox"
    );
    if (dlg?.open) dlg.close();
    this._zoomOpen = false;
    this._resumeInteraction();
  };

  private _onDialogClick = (e: MouseEvent) => {
    const dlg = e.currentTarget as HTMLDialogElement;
    if (e.target !== dlg) return;
    const rect = dlg.getBoundingClientRect();
    const outside =
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom;
    if (outside) this._closeZoom();
  };

  private _onDialogClose = () => {
    if (this._zoomOpen) {
      this._zoomOpen = false;
      this._resumeInteraction();
    }
  };

  // ------------------------------------------------------------
  // Lifecycle
  // ------------------------------------------------------------

  connectedCallback() {
    super.connectedCallback();

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const animDisabled = this.config?.enable_entrance_anim === false;

    if (reduceMotion || animDisabled) {
      this._animState = "in";
    } else {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          this._animState = "in";
        });
      });
    }

    // The hotspot pulse is an infinite animation — mirror an `out-of-view`
    // attribute so CSS can park it once the section scrolls away.
    if ("IntersectionObserver" in window) {
      this._io = new IntersectionObserver(
        (entries) => {
          const ent = entries[0];
          if (!ent) return;
          this.toggleAttribute("out-of-view", !ent.isIntersecting);
        },
        { threshold: 0 }
      );
      this._io.observe(this);
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._teardownAutoplay();
    this._io?.disconnect();
    this._io = null;
  }

  updated(_changed: PropertyValues) {
    // Replay the detail cross-fade only when the active hotspot changed.
    const active = this._activeIndex(this._hotspots().length);
    if (active !== this._lastRenderedActive) {
      this._lastRenderedActive = active;
      this._replayDetailFade();
    }
    // (Re)wire autoplay after every settled render.
    this._teardownAutoplay();
    this._setupAutoplay();
  }

  private _replayDetailFade() {
    const sels = [".ip-detail-img", ".ip-detail-title", ".ip-detail-desc"];
    for (const sel of sels) {
      const el = this.renderRoot.querySelector(sel) as HTMLElement | null;
      if (!el) continue;
      el.classList.remove("is-enter");
      // Force reflow so the animation restarts.
      void el.offsetWidth;
      el.classList.add("is-enter");
    }
  }

  // ------------------------------------------------------------
  // Autoplay (auto-advance through hotspots)
  // ------------------------------------------------------------

  private _setupAutoplay() {
    const c = this.config || {};
    if (!c.autoplay) return;
    if (this._interactionPaused || this._zoomOpen) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const total = this._hotspots().length;
    if (total < 2) return;

    const delay =
      Math.max(
        2,
        this._num(this._pickValue<AutoplayDelay>(c.autoplay_delay, "5"), 5)
      ) * 1000;
    this._autoplayTimer = window.setTimeout(() => {
      this._autoplayTimer = null;
      const next = (this._activeIndex(total) + 1) % total;
      this._active = next;
    }, delay);
  }

  private _teardownAutoplay() {
    if (this._autoplayTimer) {
      clearTimeout(this._autoplayTimer);
      this._autoplayTimer = null;
    }
  }

  private _pauseInteraction = () => {
    if (this._interactionPaused) return;
    this._interactionPaused = true;
    this._teardownAutoplay();
  };

  private _resumeInteraction = () => {
    if (!this._interactionPaused) return;
    if (this._zoomOpen) return;
    this._interactionPaused = false;
    this._setupAutoplay();
  };

  // ------------------------------------------------------------
  // SVG icons (explicit methods so no field-id string literals are interpolated)
  // ------------------------------------------------------------

  private _expandIcon() {
    return html`<svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
    </svg>`;
  }

  private _closeIcon() {
    return html`<svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>`;
  }

  private _prevIcon(ar: boolean) {
    return ar
      ? html`<svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m9 6 6 6-6 6" />
        </svg>`
      : html`<svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m15 6-6 6 6 6" />
        </svg>`;
  }

  private _nextIcon(ar: boolean) {
    return ar
      ? html`<svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m15 6-6 6 6 6" />
        </svg>`
      : html`<svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m9 6 6 6-6 6" />
        </svg>`;
  }

  // ------------------------------------------------------------
  // Host style (CSS custom properties)
  // ------------------------------------------------------------

  private _buildHostStyle(
    c: InteractiveProductConfig,
    aspect: DetailImageAspect
  ): string {
    const aspectVal =
      aspect === "natural" ? "4 / 3" : aspect.replace("/", " / ");
    const parts = [
      c.bg_color ? `--ip-bg:${c.bg_color}` : "",
      c.title_color ? `--ip-title:${c.title_color}` : "",
      c.subtitle_color ? `--ip-subtitle:${c.subtitle_color}` : "",
      c.accent_color ? `--ip-accent:${c.accent_color}` : "",
      c.card_bg ? `--ip-card-bg:${c.card_bg}` : "",
      c.card_title_color ? `--ip-card-title:${c.card_title_color}` : "",
      c.card_text_color ? `--ip-card-text:${c.card_text_color}` : "",
      c.marker_bg ? `--ip-marker-bg:${c.marker_bg}` : "",
      `--ip-detail-aspect:${aspectVal}`,
    ];
    parts.push(...resolveSectionSpacing(c, (v, f) => this._pickValue(v, f)));

    return parts.filter(Boolean).join("; ");
  }

  // ------------------------------------------------------------
  // Render
  // ------------------------------------------------------------

  render() {
    const c: InteractiveProductConfig = this.config || {};
    const ar = this._lang() === "ar";

    const theme = this._pickValue<InteractiveTheme>(c.theme, "light");
    const headerLayout = this._pickValue<HeaderLayout>(c.header_layout, "top");
    const mobileCardLayout = this._pickValue<MobileCardLayout>(
      c.mobile_card_layout,
      "stacked"
    );
    const hsSize = this._pickValue<HotspotSize>(c.hotspot_size, "medium");
    const detailAspect = this._pickValue<DetailImageAspect>(
      c.detail_image_aspect,
      "4/3"
    );
    const cardSize = this._pickValue<CardSize>(c.card_size, "medium");
    const mediaWidth = this._pickValue<DetailMediaWidth>(
      c.detail_media_width,
      "medium"
    );
    const contentAlign = this._pickValue<ContentAlign>(c.content_align, "start");
    const navStyle = this._pickValue<NavStyle>(c.nav_style, "pills");
    const reverse = !!c.reverse_layout;
    const pulse = c.enable_pulse !== false;
    const showNav = c.show_pills !== false;
    const enableZoom = !!c.enable_zoom;
    const fadeEdges = !!c.fade_stage_edges;
    const enableAnim = c.enable_entrance_anim !== false;
    const enterState = enableAnim ? this._animState : "in";

    const hostStyle = this._buildHostStyle(c, detailAspect);

    const localizedEyebrow = this.localizedString(c.eyebrow);
    const localizedSectionTitle = this.localizedString(c.section_title);
    const localizedSectionSubtitle = this.localizedString(c.section_subtitle);

    const image = (c.product_image || "").trim();
    const hotspots = this._hotspots();
    const active = this._activeIndex(hotspots.length);

    // Empty state: nothing to show at all.
    if (!image && hotspots.length === 0) {
      return html`<section class="ip" data-theme=${theme} style=${hostStyle}>
        <p class="ip-empty">
          ${ar
            ? "أضف صورة المنتج ومؤشرًا واحدًا على الأقل لعرض هذا القسم."
            : "Add a product image and at least one hotspot to display this section."}
        </p>
      </section>`;
    }

    const header =
      localizedEyebrow || localizedSectionTitle || localizedSectionSubtitle
        ? html`<header class="ip-header">
            ${localizedEyebrow
              ? html`<p class="ip-eyebrow">${localizedEyebrow}</p>`
              : nothing}
            ${localizedSectionTitle
              ? html`<h2 class="ip-title">${localizedSectionTitle}</h2>`
              : nothing}
            ${localizedSectionSubtitle
              ? html`<p class="ip-subtitle">${localizedSectionSubtitle}</p>`
              : nothing}
          </header>`
        : nothing;

    const activeHotspot = hotspots[active];

    return html`
      <section
        class="ip"
        data-theme=${theme}
        data-header-layout=${headerLayout}
        data-mobile-card=${mobileCardLayout}
        data-reverse=${reverse ? "on" : "off"}
        data-hs=${hsSize}
        data-card-size=${cardSize}
        data-media-width=${mediaWidth}
        data-content-align=${contentAlign}
        data-pulse=${pulse ? "on" : "off"}
        data-fade-edges=${fadeEdges ? "on" : "off"}
        data-enter=${enterState}
        style=${hostStyle}
        aria-label=${localizedSectionTitle ||
        (ar ? "مميزات المنتج" : "Product features")}
        @pointerenter=${this._pauseInteraction}
        @pointerleave=${this._resumeInteraction}
        @focusin=${this._pauseInteraction}
        @focusout=${this._resumeInteraction}
        @keydown=${this._onKeyDown}
      >
        <div class="ip-shell">
          ${header}
          <div class="ip-content" data-reverse=${reverse ? "on" : "off"}>
            ${this._renderStage(image, hotspots, active, ar)}
            ${hotspots.length
              ? this._renderDetails(
                  activeHotspot,
                  hotspots,
                  active,
                  showNav,
                  navStyle,
                  enableZoom,
                  ar
                )
              : nothing}
          </div>
        </div>
        ${enableZoom && activeHotspot
          ? this._renderLightbox(activeHotspot, hotspots, active, ar)
          : nothing}
      </section>
    `;
  }

  private _renderStage(
    image: string,
    hotspots: Hotspot[],
    active: number,
    ar: boolean
  ) {
    return html`
      <div class="ip-stage-wrap">
        <div
          class="ip-stage"
          @touchstart=${this._onTouchStart}
          @touchend=${this._onTouchEnd}
        >
          ${image
            ? html`<img
                class="ip-img"
                src=${image}
                alt=${ar ? "صورة المنتج" : "Product image"}
                draggable="false"
              />`
            : html`<div class="ip-stage-empty">
                ${ar ? "أضف صورة المنتج" : "Add a product image"}
              </div>`}
          ${image
            ? hotspots.map((h, i) => {
                const { x, y } = this._pos(h, i);
                const localizedMarkerAria =
                  this.localizedString(h.title) ||
                  `${ar ? "ميزة" : "Feature"} ${i + 1}`;
                return html`<button
                  type="button"
                  class="ip-hotspot"
                  data-active=${i === active ? "true" : "false"}
                  style=${`left:${x}%; top:${y}%; --ip-hs-delay:${(0.4 + i * 0.08).toFixed(2)}s`}
                  aria-pressed=${i === active ? "true" : "false"}
                  aria-label=${localizedMarkerAria}
                  @click=${() => this._setActive(i)}
                >
                  ${i + 1}
                </button>`;
              })
            : nothing}
        </div>
      </div>
    `;
  }

  private _renderDetails(
    activeHotspot: Hotspot | undefined,
    hotspots: Hotspot[],
    active: number,
    showNav: boolean,
    navStyle: NavStyle,
    enableZoom: boolean,
    ar: boolean
  ) {
    const detailAspect = this._pickValue<DetailImageAspect>(
      this.config?.detail_image_aspect,
      "4/3"
    );
    const img = activeHotspot?.image || "";
    const localizedTitle = this.localizedString(activeHotspot?.title);
    const localizedDescription = this.localizedString(
      activeHotspot?.description
    );

    return html`
      <aside
        class="ip-details"
        data-has-media=${img ? "true" : "false"}
        aria-live="polite"
        @touchstart=${this._onTouchStart}
        @touchend=${this._onTouchEnd}
      >
        <div
          class="ip-detail-media"
          data-aspect=${detailAspect}
          data-empty=${img ? "false" : "true"}
        >
          ${img
            ? html`<img
                class="ip-detail-img is-enter"
                src=${img}
                alt=${localizedTitle || (ar ? "صورة الميزة" : "Feature image")}
                loading="lazy"
                draggable="false"
              />`
            : nothing}
          ${img && enableZoom
            ? html`<button
                type="button"
                class="ip-zoom-btn"
                aria-label=${ar ? "تكبير صورة الميزة" : "Zoom feature image"}
                @click=${() => this._openZoom()}
              >
                <span class="ip-zoom-icon">${this._expandIcon()}</span>
              </button>`
            : nothing}
        </div>
        ${localizedTitle
          ? html`<h3 class="ip-detail-title is-enter">${localizedTitle}</h3>`
          : nothing}
        ${localizedDescription
          ? html`<p class="ip-detail-desc is-enter">${localizedDescription}</p>`
          : nothing}
        ${showNav && hotspots.length > 1
          ? navStyle === "controls"
            ? this._renderControlsBar(hotspots, active, ar)
            : this._renderPills(hotspots, active, ar)
          : nothing}
      </aside>
    `;
  }

  private _renderPills(hotspots: Hotspot[], active: number, ar: boolean) {
    return html`<div class="ip-pills">
      ${hotspots.map(
        (h, i) => html`<button
          type="button"
          class="ip-pill"
          data-active=${i === active ? "true" : "false"}
          aria-pressed=${i === active ? "true" : "false"}
          aria-label=${this.localizedString(h.title) ||
          `${ar ? "ميزة رقم" : "Feature"} ${i + 1}`}
          @click=${() => this._setActive(i)}
        >
          ${i + 1}
        </button>`
      )}
    </div>`;
  }

  private _renderControlsBar(hotspots: Hotspot[], active: number, ar: boolean) {
    return html`<div class="ip-controls">
      <div class="ip-counter" aria-hidden="true">
        <b class="ip-counter-cur">${this._pad2(active + 1)}</b>
        <span class="ip-counter-sep">/</span>
        <span class="ip-counter-total">${this._pad2(hotspots.length)}</span>
      </div>
      <div class="ip-track">
        ${hotspots.map(
          (h, i) => html`<button
            type="button"
            class="ip-track-seg"
            data-active=${i === active ? "true" : "false"}
            aria-pressed=${i === active ? "true" : "false"}
            aria-label=${this.localizedString(h.title) ||
            `${ar ? "ميزة رقم" : "Feature"} ${i + 1}`}
            @click=${() => this._setActive(i)}
          ></button>`
        )}
      </div>
      <div class="ip-arrows">
        <button
          type="button"
          class="ip-arrow"
          aria-label=${ar ? "الميزة السابقة" : "Previous feature"}
          @click=${() => this._step(-1)}
        >
          ${this._prevIcon(ar)}
        </button>
        <button
          type="button"
          class="ip-arrow"
          aria-label=${ar ? "الميزة التالية" : "Next feature"}
          @click=${() => this._step(1)}
        >
          ${this._nextIcon(ar)}
        </button>
      </div>
    </div>`;
  }

  private _renderLightbox(
    activeHotspot: Hotspot,
    hotspots: Hotspot[],
    active: number,
    ar: boolean
  ) {
    const img = activeHotspot.image || "";
    const localizedTitle = this.localizedString(activeHotspot.title);
    const localizedDescription = this.localizedString(
      activeHotspot.description
    );

    return html`<dialog
      class="ip-lightbox"
      aria-label=${localizedTitle || (ar ? "معاينة الميزة" : "Feature preview")}
      @click=${this._onDialogClick}
      @close=${this._onDialogClose}
    >
      <div
        class="ip-lb-media"
        @touchstart=${this._onTouchStart}
        @touchend=${this._onTouchEnd}
      >
        ${img
          ? html`<img
              class="ip-lb-img"
              src=${img}
              alt=${localizedTitle || (ar ? "صورة الميزة" : "Feature image")}
              draggable="false"
            />`
          : nothing}
        <button
          type="button"
          class="ip-lb-close"
          aria-label=${ar ? "إغلاق" : "Close"}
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
          ${localizedTitle
            ? html`<h3 class="ip-lb-title">${localizedTitle}</h3>`
            : nothing}
          ${localizedDescription
            ? html`<p class="ip-lb-desc">${localizedDescription}</p>`
            : nothing}
        </div>
        ${hotspots.length > 1
          ? html`<div class="ip-lb-nav">
              <div class="ip-counter" aria-hidden="true">
                <b class="ip-counter-cur">${this._pad2(active + 1)}</b>
                <span class="ip-counter-sep">/</span>
                <span class="ip-counter-total"
                  >${this._pad2(hotspots.length)}</span
                >
              </div>
              <div class="ip-arrows">
                <button
                  type="button"
                  class="ip-arrow"
                  aria-label=${ar ? "الميزة السابقة" : "Previous feature"}
                  @click=${() => this._step(-1)}
                >
                  ${this._prevIcon(ar)}
                </button>
                <button
                  type="button"
                  class="ip-arrow"
                  aria-label=${ar ? "الميزة التالية" : "Next feature"}
                  @click=${() => this._step(1)}
                >
                  ${this._nextIcon(ar)}
                </button>
              </div>
            </div>`
          : nothing}
      </div>
    </dialog>`;
  }
}
