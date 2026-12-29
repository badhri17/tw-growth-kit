import { html, nothing, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";
import { GrowthElement } from "../../shared/growth-element";
import { resolveSectionSpacing } from "../../shared/section-spacing";
import {
  fetchProductDetails,
  formatMoney,
  pickerSelection,
  sallaGlobal,
  type ResolvedProduct,
} from "../../shared/product";
import type { Clip, Layout, Viewer, VideoGalleryConfig } from "./types";
import { color, icon, mediaUrl, ratio, timeLabel } from "./media";
import { galleryStyles } from "./style";
import { playerStyles } from "./player-style";

export default class GrowthVideoGallery extends GrowthElement {
  static styles = [galleryStyles, playerStyles];
  @property({ type: Object }) config?: VideoGalleryConfig;

  private clips: Clip[] = [];
  private products = new Map<number, ResolvedProduct>();
  private pending = new Set<number>();
  private resizeObserver?: ResizeObserver;
  private playerVisibility?: IntersectionObserver;
  private visibilityObserver?: IntersectionObserver;
  private loadObserver?: IntersectionObserver;
  private readonly visibleClips = new Set<number>();
  private readonly seenClips = new Set<number>();
  private readonly watchedClips = new Set<number>();
  private readonly failedPreviews = new Set<number>();
  private readonly cartStates = new Map<number, "loading" | "added">();
  private readonly cartTimers = new Map<number, number>();
  private reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  private resizeFrame = 0;
  private previewTimer = 0;
  private drag?: { id: number; origin: number; left: number; dragged: boolean };
  private swipeClose?: { x: number; y: number; active: boolean; dy: number };
  private ignoreClick = false;
  private holdTimer = 0;
  private holding = false;
  private wasPlaying = false;
  private previousFocus?: HTMLElement;
  private wheelTime = -Infinity;
  private resumeTime = 0;

  @state() private page = 0;
  @state() private lastPage = 0;
  @state() private cinemaIndex = 0;
  @state() private preview = -1;
  @state() private active = -1;
  @state() private expanded = false;
  @state() private muted = true;
  @state() private playing = false;
  @state() private failed = false;

  private get rtl() {
    return this._lang() === "ar";
  }
  private t(ar: string, en: string) {
    return this.rtl ? ar : en;
  }
  private get layout() {
    return this._pickValue<Layout>(this.config?.gkv_layout, "slider");
  }
  private get viewer() {
    return this._pickValue<Viewer>(this.config?.gkv_viewer, "reels");
  }
  private get focusCards() {
    return (
      this.layout === "slider" &&
      this._pickValue<string>(this.config?.gkv_order, "flat") === "focus"
    );
  }
  private get overlay() {
    return this.active >= 0 && (this.viewer !== "inline" || this.expanded);
  }
  private get reels() {
    return this.viewer === "reels";
  }
  private get stories() {
    return this.viewer === "stories";
  }
  private get wrap() {
    return this.config?.gkv_wrap !== false;
  }
  private get previewMode() {
    return this._pickValue<string>(this.config?.gkv_preview, "hover");
  }
  private get player() {
    return this.renderRoot.querySelector<HTMLVideoElement>("video.player");
  }
  private get rail() {
    return this.renderRoot.querySelector<HTMLElement>(".rail");
  }
  private get feed() {
    return this.renderRoot.querySelector<HTMLElement>(".feed");
  }
  private get modal() {
    return this.renderRoot.querySelector<HTMLDialogElement>("dialog");
  }

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener("visibilitychange", this.onVisibility);
    this.reducedMotion.addEventListener("change", this.resetPreview);
    if (this.hasUpdated) this.updateComplete.then(() => this.observe());
  }

  disconnectedCallback() {
    this.stopMedia();
    this.clearHold();
    this.clearPreviewTimer();
    this.clearCartTimers();
    this.modal?.close();
    this.active = this.preview = -1;
    this.expanded = false;
    this.resizeObserver?.disconnect();
    this.visibilityObserver?.disconnect();
    this.loadObserver?.disconnect();
    this.playerVisibility?.disconnect();
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.reducedMotion.removeEventListener("change", this.resetPreview);
    cancelAnimationFrame(this.resizeFrame);
    super.disconnectedCallback();
  }

  protected willUpdate(changed: PropertyValues<this>) {
    if (!changed.has("config")) return;
    this.stopMedia();
    this.clearHold();
    this.clearPreviewTimer();
    this.clearCartTimers();
    this.modal?.close();
    this.previousFocus = undefined;
    this.active = this.preview = -1;
    this.drag = undefined;
    this.swipeClose = undefined;
    this.ignoreClick = false;
    this.expanded = this.playing = this.failed = false;
    this.cinemaIndex = this.page = this.lastPage = 0;
    this.resumeTime = 0;
    this.seenClips.clear();
    this.watchedClips.clear();
    this.failedPreviews.clear();
    this.cartStates.clear();
    const items = this.config?.gkv_videos;
    this.clips = (Array.isArray(items) ? items : []).flatMap((item) => {
      const src = mediaUrl(item?.gkv_src);
      if (!src) return [];
      const product = pickerSelection(item.gkv_product);
      if (product && this._pickValue<string>(this.config?.gkv_products, "badge") !== "none") {
        this.resolveProduct(product.id, product.label);
      }
      return [
        {
          src,
          product,
          poster: mediaUrl(item.gkv_poster, true),
          heading: this.localizedString(item.gkv_clip_name),
          details: this.localizedString(item.gkv_details),
          link: mediaUrl(item.gkv_link),
          cta: this.localizedString(item.gkv_cta),
        },
      ];
    });
  }

  protected updated(changed: PropertyValues) {
    if (changed.has("config")) {
      if (this.rail) this.rail.scrollLeft = 0;
      this.observe();
    } else if (changed.has("cinemaIndex")) {
      this.observe();
    }
    if (changed.has("active") || changed.has("expanded")) {
      this.playerVisibility?.disconnect();
      if (this.overlay && !this.modal?.open) {
        this.modal?.showModal();
        this.alignFeed();
      }
      if (this.active >= 0) {
        const video = this.player;
        if (!video) return;
        video.muted = this.muted;
        video.playbackRate = Math.min(2, Math.max(0.5, this._num(this.config?.gkv_speed, 1)));
        if (this.resumeTime && video.readyState >= 1) {
          video.currentTime = this.resumeTime;
          this.resumeTime = 0;
        }
        this.play(video);
        if (!this.overlay) {
          // In circle mode the inline player is outside the thumbnail rail.
          // Observe the playing video itself, independently of the cover.
          this.playerVisibility = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) video.pause();
          });
          this.playerVisibility.observe(video);
        }
      } else this.resetPreview();
    }
  }

  private async resolveProduct(id: number, label: string) {
    if (this.pending.has(id) || this.products.has(id)) return;
    this.pending.add(id);
    try {
      this.products.set(id, await fetchProductDetails(id, label));
      this.requestUpdate();
    } catch {
      // The picker label and /p{id} still work while the SDK is unavailable.
    } finally {
      this.pending.delete(id);
    }
  }

  private observe() {
    this.resizeObserver?.disconnect();
    this.visibilityObserver?.disconnect();
    this.loadObserver?.disconnect();
    this.visibleClips.clear();
    if (!this.isConnected || !this.clips.length) return;
    const firstVisible = this.layout === "cinema" ? this.cinemaIndex : 0;
    if (!this.seenClips.has(firstVisible)) {
      this.seenClips.add(firstVisible);
      if (!this.clips[firstVisible]?.poster) this.requestUpdate();
    }
    this.resizeObserver = new ResizeObserver(() => {
      cancelAnimationFrame(this.resizeFrame);
      this.resizeFrame = requestAnimationFrame(() => {
        this.measure();
        this.alignFeed();
      });
    });
    this.resizeObserver.observe(this);
    if (this.rail) this.resizeObserver.observe(this.rail);
    this.measure();

    this.loadObserver = new IntersectionObserver(
      (entries) => {
        let updated = false;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const i = Number((entry.target as HTMLElement).dataset.index);
          this.loadObserver?.unobserve(entry.target);
          if (!this.seenClips.has(i)) {
            this.seenClips.add(i);
            if (!this.clips[i]?.poster) updated = true;
          }
        }
        if (updated) this.requestUpdate();
      },
      { root: this.rail ?? null, rootMargin: this.rail ? "0px 80px" : "200px 0px" }
    );

    this.visibilityObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const i = Number((entry.target as HTMLElement).dataset.index);
          if (entry.isIntersecting && entry.intersectionRatio >= 0.35) this.visibleClips.add(i);
          else {
            this.visibleClips.delete(i);
            if (this.preview === i) this.preview = -1;
          }
        }
        this.autoPreview();
      },
      { threshold: [0, 0.35] }
    );
    this.renderRoot.querySelectorAll(".tile, .filmstrip button").forEach((node) => {
      if (node.classList.contains("tile")) this.visibilityObserver?.observe(node);
      const i = Number((node as HTMLElement).dataset.index);
      if (!this.seenClips.has(i)) this.loadObserver?.observe(node);
    });
  }

  private clearPreviewTimer() {
    window.clearTimeout(this.previewTimer);
    this.previewTimer = 0;
  }

  private clearCartTimers() {
    for (const timer of this.cartTimers.values()) window.clearTimeout(timer);
    this.cartTimers.clear();
  }

  private onVisibility = () => {
    if (document.hidden) {
      this.stopMedia();
      this.clearPreviewTimer();
      this.preview = -1;
    } else this.autoPreview();
  };

  private stopMedia() {
    this.renderRoot?.querySelectorAll("video").forEach((v) => v.pause());
  }

  private resetPreview = () => {
    this.clearPreviewTimer();
    this.preview = -1;
    this.autoPreview();
  };

  private autoPreview(next = false) {
    this.clearPreviewTimer();
    if (
      this.active >= 0 ||
      document.hidden ||
      this.reducedMotion.matches ||
      this.previewMode !== "auto"
    )
      return;
    const list = [...this.visibleClips]
      .filter((i) => !this.failedPreviews.has(i))
      .sort((a, b) => a - b);
    if (!list.length) {
      this.preview = -1;
      return;
    }
    if (!next && list.includes(this.preview)) {
      if (list.length > 1) this.scheduleNextPreview();
      return;
    }
    this.preview = list.find((i) => i > this.preview) ?? list[0];
    if (list.length > 1) this.scheduleNextPreview();
  }

  private scheduleNextPreview() {
    this.clearPreviewTimer();
    this.previewTimer = window.setTimeout(() => this.autoPreview(true), 5000);
  }

  private onTeaserError(i: number) {
    this.failedPreviews.add(i);
    if (this.previewMode === "auto") this.autoPreview(true);
    else if (this.preview === i) this.preview = -1;
  }

  private hover(e: PointerEvent, i: number) {
    if (
      this.active < 0 &&
      e.pointerType === "mouse" &&
      !this.reducedMotion.matches &&
      this.previewMode === "hover"
    )
      this.preview = i;
  }

  private step() {
    const rail = this.rail;
    const tile = rail?.querySelector<HTMLElement>(".tile");
    if (!rail || !tile) return 1;
    // Focus mode scales inactive cards. Use the layout width, before transforms.
    return (
      parseFloat(getComputedStyle(tile).width) + (parseFloat(getComputedStyle(rail).columnGap) || 0)
    );
  }

  private measure() {
    const rail = this.rail;
    if (!rail) return;
    const limit = rail.scrollWidth - rail.clientWidth;
    this.lastPage = limit > 1 ? Math.ceil((limit - 1) / this.step()) : 0;
    this.page = Math.min(this.page, this.lastPage);
    this.railScroll();
  }

  private railScroll() {
    const rail = this.rail;
    if (!rail || !this.lastPage) return;
    const pos = Math.abs(rail.scrollLeft);
    const end = rail.scrollWidth - rail.clientWidth;
    this.page = pos >= end - 1 ? this.lastPage : Math.round(pos / this.step());
  }

  private moveRail(i: number, instant = false) {
    if (this.layout === "cinema") {
      if (this.active >= 0) return this.selectClip(i);
      this.cinemaIndex = i;
      this.ensureThumb();
      return;
    }
    this.rail?.scrollTo({
      left: (this.rtl ? -1 : 1) * i * this.step(),
      behavior: instant || this.reducedMotion.matches ? "instant" : "smooth",
    });
  }

  private ensureThumb() {
    const strip = this.renderRoot.querySelector<HTMLElement>(".filmstrip");
    const thumb = strip?.children[this.cinemaIndex] as HTMLElement | undefined;
    if (!strip || !thumb) return;
    strip.scrollBy({
      left:
        thumb.getBoundingClientRect().left -
        strip.getBoundingClientRect().left -
        (strip.clientWidth - thumb.clientWidth) / 2,
      behavior: this.reducedMotion.matches ? "instant" : "smooth",
    });
  }

  private startDrag(e: PointerEvent) {
    this.ignoreClick = false;
    if (e.pointerType !== "mouse" || e.button !== 0 || !this.rail || this.active >= 0) return;
    this.drag = { id: e.pointerId, origin: e.clientX, left: this.rail.scrollLeft, dragged: false };
  }
  private dragRail(e: PointerEvent) {
    const rail = this.rail,
      drag = this.drag;
    if (!rail || !drag || !e.buttons || e.pointerId !== drag.id) return;
    const distance = drag.origin - e.clientX;
    if (Math.abs(distance) < 5 && !drag.dragged) return;
    if (!drag.dragged) {
      rail.setPointerCapture(e.pointerId);
      rail.classList.add("dragging");
      drag.dragged = this.ignoreClick = true;
    }
    rail.scrollLeft = drag.left + distance;
  }
  private endDrag() {
    if (this.drag?.dragged && this.rail) {
      this.rail.classList.remove("dragging");
      this.railScroll();
      this.moveRail(this.page);
    }
    this.drag = undefined;
  }

  private async play(video: HTMLVideoElement) {
    if (document.hidden || !video.isConnected) return;
    try {
      await video.play();
    } catch (error) {
      if (video !== this.player) return;
      // iOS and browsers with a strict autoplay policy may refuse unmuted
      // continuation when a new slide becomes active.
      if (error instanceof DOMException && error.name === "NotAllowedError" && !video.muted) {
        video.muted = this.muted = true;
        try {
          await video.play();
        } catch {
          /* manual play is still available */
        }
      }
      this.playing = !video.paused;
    }
  }

  private openClip(i: number, e: MouseEvent) {
    if (e.detail && this.ignoreClick) {
      this.ignoreClick = false;
      return;
    }
    this.previousFocus = e.currentTarget as HTMLElement;
    this.wheelTime = -Infinity;
    this.muted = this.config?.gkv_silent !== false;
    this.selectClip(i);
  }

  private selectClip(i: number) {
    if (this.active === i) return;
    this.clearHold();
    this.clearPreviewTimer();
    this.stopMedia();
    this.playing = this.failed = false;
    this.resumeTime = 0;
    this.preview = -1;
    this.watchedClips.add(i);
    this.active = i;
    if (this.layout === "cinema") {
      this.cinemaIndex = i;
      this.ensureThumb();
    }
    if (!this.overlay && this.layout !== "cinema") {
      if (this.layout !== "grid") this.moveRail(Math.min(i, this.lastPage));
      if (this.layout === "grid")
        this.renderRoot.querySelectorAll<HTMLElement>(".tile")[i]?.scrollIntoView({
          block: "nearest",
          behavior: this.reducedMotion.matches ? "instant" : "smooth",
        });
    }
  }

  private expand() {
    this.resumeTime = this.player?.currentTime ?? 0;
    this.stopMedia();
    this.expanded = true;
  }

  private closePlayer() {
    if (this.active < 0) return;
    this.clearHold();
    this.stopMedia();
    this.modal?.close();
    this.playing = this.failed = this.expanded = false;
    this.resumeTime = 0;
    this.swipeClose = undefined;
    this.active = -1;
    const restore = this.previousFocus;
    this.previousFocus = undefined;
    this.updateComplete.then(() => {
      const target = restore?.isConnected
        ? restore
        : this.renderRoot.querySelector<HTMLElement>(".cover-button");
      target?.focus({ preventScroll: true });
    });
  }

  private togglePlayback() {
    const video = this.player;
    if (!video) return;
    if (this.failed) {
      this.failed = false;
      video.load();
    }
    if (video.paused) this.play(video);
    else video.pause();
  }

  private mute() {
    if (this.player) this.player.muted = this.muted = !this.muted;
  }

  private atLimit(i: number, max: number, delta: number) {
    return !this.wrap && (i + delta < 0 || i + delta > max);
  }

  private change(delta: number) {
    const max = this.clips.length - 1;
    if (!max || this.atLimit(this.active, max, delta)) return;
    const i = (this.active + delta + max + 1) % (max + 1);
    const adjacent = Math.abs(this.active - i) === 1;
    if (this.overlay && this.feed && adjacent && !this.reducedMotion.matches) {
      this.scrollFeed(i, "smooth");
    } else {
      this.selectClip(i);
      this.alignFeed();
    }
  }

  private scrollFeed(i: number, behavior: ScrollBehavior) {
    const feed = this.feed;
    if (!feed) return;
    feed.scrollTo({
      top: this.reels ? i * feed.clientHeight : 0,
      left: this.reels ? 0 : (this.rtl ? -1 : 1) * i * feed.clientWidth,
      behavior,
    });
  }

  private alignFeed() {
    if (this.overlay) this.scrollFeed(this.active, "instant");
  }

  private feedScroll() {
    const feed = this.feed;
    if (!feed?.clientHeight || !this.overlay) return;
    const position = this.reels
      ? feed.scrollTop / feed.clientHeight
      : Math.abs(feed.scrollLeft) / feed.clientWidth;
    const i = Math.max(0, Math.min(this.clips.length - 1, Math.round(position)));
    if (i !== this.active) this.selectClip(i);
  }

  private wheel(e: WheelEvent) {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return;
    e.preventDefault();
    if (Math.abs(e.deltaY) < 4 && !e.deltaMode) return;
    const now = performance.now();
    if (now - this.wheelTime > 360) {
      this.change(e.deltaY > 0 ? 1 : -1);
      this.wheelTime = now;
    }
  }

  private onEnd() {
    const ending = this._pickValue<string>(this.config?.gkv_ending, "next");
    if (ending === "repeat" || (ending === "next" && this.clips.length === 1 && this.wrap)) {
      if (this.player) {
        this.player.currentTime = 0;
        this.play(this.player);
      }
    } else if (ending === "next") this.change(1);
  }

  private hold(e: PointerEvent) {
    if (!this.stories || e.button !== 0) return;
    this.clearHold();
    this.holdTimer = window.setTimeout(() => {
      this.holding = true;
      this.wasPlaying = this.playing;
      this.player?.pause();
    }, 220);
  }

  private clearHold() {
    window.clearTimeout(this.holdTimer);
    this.holding = this.wasPlaying = false;
  }

  private releaseHold(e: PointerEvent) {
    window.clearTimeout(this.holdTimer);
    if (this.holding && this.wasPlaying && this.player) this.play(this.player);
    this.wasPlaying = false;
    if (e.type === "pointercancel") this.holding = false;
  }

  private tap(e: MouseEvent) {
    if (this.holding) {
      this.clearHold();
      return;
    }
    if (!this.stories || !e.detail || this.clips.length === 1) return this.togglePlayback();
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    if (pos > 0.35 && pos < 0.65) return this.togglePlayback();
    this.change(pos < 0.5 === this.rtl ? 1 : -1);
  }

  private keyPress(e: KeyboardEvent) {
    if (this.active < 0 || e.altKey || e.metaKey || e.ctrlKey) return;
    const target = e.target as HTMLElement;
    if (target.matches("input") && e.key !== "Escape") return;
    switch (e.key) {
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
        if (target.matches("button,a")) return;
        this.togglePlayback();
        break;
      default:
        return;
    }
    e.preventDefault();
    e.stopPropagation();
  }

  private onMetadata(e: Event) {
    const video = e.currentTarget as HTMLVideoElement;
    if (video === this.player && this.resumeTime > 0 && Number.isFinite(video.duration)) {
      video.currentTime = Math.min(this.resumeTime, Math.max(0, video.duration - 0.1));
      this.resumeTime = 0;
    }
    this.progress(e);
  }

  private progress(e: Event) {
    const video = e.currentTarget as HTMLVideoElement;
    if (video !== this.player) return;
    const current = video.currentTime;
    const duration = video.duration;
    const fraction = duration > 0 ? current / duration : 0;
    const stage = video.parentElement!;
    const range = stage.querySelector("input");
    if (range) {
      range.value = String(fraction * 1000);
      range.setAttribute("aria-valuetext", timeLabel(current) + " / " + timeLabel(duration));
    }
    stage.style.setProperty("--played", 100 * fraction + "%");
    const clock = stage.querySelector("time");
    if (clock) clock.textContent = timeLabel(current) + " / " + timeLabel(duration);
  }

  private seek(e: Event) {
    const video = this.player;
    if (video && Number.isFinite(video.duration))
      video.currentTime = (video.duration * (e.target as HTMLInputElement).valueAsNumber) / 1000;
  }

  private arrow(delta: number, player = false) {
    const forward = delta > 0;
    const vertical = player && this.reels;
    const id = vertical ? (forward ? "down" : "up") : forward === this.rtl ? "left" : "right";
    return icon(id);
  }

  private arrows(index: number, max: number, player = false) {
    const showArrows = this.config?.gkv_arrows !== false;
    if (!max || !showArrows) return nothing;
    return html`<div class=${player ? "viewer-arrows" : "arrows"}>
      ${[-1, 1].map(
        (delta) =>
          html`<button
            type="button"
            class="round"
            ?disabled=${this.atLimit(index, max, delta)}
            aria-label=${delta === 1 ? this.t("المقطع التالي", "Next video") : this.t("المقطع السابق", "Previous video")}
            @click=${() => (player ? this.change(delta) : this.moveRail((index + delta + max + 1) % (max + 1)))}
          >
            ${this.arrow(delta, player)}
          </button>`
      )}
    </div>`;
  }

  private pagination(index: number, max: number) {
    const mode = this._pickValue<string>(this.config?.gkv_pagination, "dots");
    if (!max || mode === "none") return nothing;
    return html`<div class="pages" data-mode=${mode}>
      ${Array.from(
        { length: max + 1 },
        (_, i) =>
          html`<button
            type="button"
            aria-label=${this.t("الانتقال إلى ", "Go to ") + (i + 1)}
            aria-current=${i === index ? "true" : "false"}
            @click=${() => this.moveRail(i)}
          ></button>`
      )}
    </div>`;
  }

  private async addToCart(id: number, fallbackHref: string, e: Event) {
    e.preventDefault();
    e.stopPropagation();
    if (this.cartStates.get(id) === "loading") return;
    const salla = sallaGlobal();
    const addItem = salla?.cart?.addItem ?? salla?.cart?.api?.addItem;
    if (typeof addItem !== "function") {
      this.player?.pause();
      if (fallbackHref) window.location.href = fallbackHref;
      return;
    }
    this.cartStates.set(id, "loading");
    this.requestUpdate();
    try {
      await addItem.call(salla.cart, { id, quantity: 1 });
      this.cartStates.set(id, "added");
      this.requestUpdate();
      const prev = this.cartTimers.get(id);
      if (prev) window.clearTimeout(prev);
      this.cartTimers.set(
        id,
        window.setTimeout(() => {
          this.cartStates.delete(id);
          this.cartTimers.delete(id);
          this.requestUpdate();
        }, 2200)
      );
    } catch {
      this.cartStates.delete(id);
      this.requestUpdate();
    }
  }

  private productLink(clip: Clip, place: "badge" | "card" | "viewer") {
    const mode = this._pickValue<string>(this.config?.gkv_products, "badge");
    if (mode === "none" || (place !== "viewer" && mode !== place)) return nothing;
    const product = clip.product ? this.products.get(clip.product.id) : undefined;
    const href =
      clip.link || mediaUrl(product?.url) || (clip.product ? "/p" + clip.product.id : "");
    if (!href) return nothing;
    const label =
      clip.cta ||
      product?.name ||
      clip.product?.label ||
      (clip.product ? this.t("تسوّق المنتج", "Shop product") : this.t("اكتشف المزيد", "Explore"));
    const saleText = product ? formatMoney(product.sale ?? product.regular, product.currency) : "";
    const compareText =
      product?.onSale && product.sale !== undefined && product.regular !== undefined
        ? formatMoney(product.regular, product.currency)
        : "";
    const image = mediaUrl(product?.image, true);
    const action = this._pickValue<string>(this.config?.gkv_product_action, "view");
    const canCart = action === "cart" && !!clip.product;
    const cartStatus = clip.product ? this.cartStates.get(clip.product.id) : undefined;

    if (place === "badge" && canCart) {
      const badgeLabel =
        cartStatus === "added"
          ? this.t("تمت الإضافة للسلة", "Added to cart")
          : this.t("أضف للسلة: ", "Add to cart: ") + label;
      return html`<button
        type="button"
        class="product badge"
        data-cart=${cartStatus ?? "idle"}
        ?disabled=${cartStatus === "loading"}
        aria-label=${badgeLabel}
        @click=${(e: Event) => this.addToCart(clip.product!.id, href, e)}
      >
        ${icon(cartStatus === "added" ? "check" : "bag")}
      </button>`;
    }

    const priceMarkup = saleText
      ? html`<small><span>${saleText}</span>${compareText ? html`<del>${compareText}</del>` : nothing}</small>`
      : nothing;

    if (canCart && place !== "badge") {
      const cartBtnText =
        cartStatus === "added"
          ? this.t("تمت الإضافة", "Added")
          : cartStatus === "loading"
            ? "..."
            : this.t("أضف للسلة", "Add");
      return html`<div class=${"product product-bar " + place}>
        <a
          class="product-info"
          aria-label=${label}
          href=${href}
          @click=${() => this.player?.pause()}
        >
          ${image ? html`<img src=${image} loading="lazy" alt="" />` : icon("bag")}
          <span>${label}${priceMarkup}</span>
        </a>
        <button
          type="button"
          class="add-cart"
          data-cart=${cartStatus ?? "idle"}
          ?disabled=${cartStatus === "loading"}
          aria-label=${this.t("أضف للسلة: ", "Add to cart: ") + label}
          @click=${(e: Event) => this.addToCart(clip.product!.id, href, e)}
        >
          ${cartStatus === "added" ? icon("check") : nothing}${cartBtnText}
        </button>
      </div>`;
    }

    return html`<a
      class=${"product " + place}
      aria-label=${label}
      href=${href}
      @click=${() => this.player?.pause()}
    >
      ${image && place !== "badge" ? html`<img src=${image} loading="lazy" alt="" />` : icon("bag")}
      ${place === "badge" ? nothing : html`<span>${label}${priceMarkup}</span>${this.arrow(1)}`}
    </a>`;
  }

  private poster(clip: Clip, fit: string, large = false, index = -1) {
    if (!clip.poster) {
      if (large) return nothing;
      if (index >= 0 && !this.seenClips.has(index)) return nothing;
      return html`<video
        class="still"
        aria-hidden="true"
        playsinline
        muted
        preload="metadata"
        src=${clip.src.includes("#") ? clip.src : clip.src + "#t=0.1"}
      ></video>`;
    }
    return html`${fit === "blur" ? html`<img class="blur" draggable="false" alt="" loading="lazy" src=${clip.poster} />` : nothing}
      <img
        class="still"
        alt=""
        draggable="false"
        loading="lazy"
        src=${clip.poster}
        @error=${() => {
          // This is our normalized copy. A broken cover falls back to the first frame.
          clip.poster = "";
          this.requestUpdate();
        }}
      />`;
  }

  private tile(clip: Clip, i: number) {
    const circles = this.layout === "circles";
    const captions = this._pickValue<string>(this.config?.gkv_captions, "overlay");
    const fit = this._pickValue<string>(this.config?.gkv_cover_fit, "cover");
    const playIcon = this._pickValue<string>(this.config?.gkv_play_icon, "glass");
    const inline = !this.overlay && this.active === i && !circles;
    const badgeLink = inline ? nothing : this.productLink(clip, "badge");
    const below = captions === "below" || (circles && captions !== "none");
    const label = clip.heading || this.t("مقطع ", "Video ") + (i + 1);
    return html`<article
      class="tile"
      data-index=${i}
      ?data-focus=${this.focusCards && i === this.page}
      ?data-active=${i === this.active}
      ?data-watched=${this.watchedClips.has(i)}
      @pointerenter=${(e: PointerEvent) => this.hover(e, i)}
      @pointerleave=${() => {
        if (this.previewMode === "hover" && this.preview === i) this.preview = -1;
      }}
    >
      <div class="frame">
        ${
          inline
            ? this.stage(clip, i)
            : html`<button
                class="cover-button"
                type="button"
                aria-label=${this.t("تشغيل ", "Play ") + label}
                @click=${(e: MouseEvent) => this.openClip(i, e)}
              >
                <span class="cover" data-fit=${fit}>
                  ${this.poster(clip, fit, false, i)}
                  ${
                    this.preview === i
                      ? html`<video
                          class="teaser"
                          playsinline
                          muted
                          .muted=${true}
                          autoplay
                          ?loop=${this.previewMode === "hover" || this.visibleClips.size === 1}
                          @ended=${() => this.autoPreview(true)}
                          @error=${() => this.onTeaserError(i)}
                          src=${clip.src}
                        ></video>`
                      : nothing
                  }
                  ${!circles && playIcon !== "none" ? html`<span class="play-icon" data-icon=${playIcon}>${icon("play")}</span>` : nothing}
                  ${!circles && captions === "overlay" && clip.heading ? html`<span class="overlay-heading">${clip.heading}</span>` : nothing}
                </span>
              </button>`
        }
        ${badgeLink}
      </div>
      ${below && clip.heading ? html`<div class="below">${clip.heading}</div>` : nothing}
      ${this.productLink(clip, "card")}
    </article>`;
  }

  private gallery() {
    if (this.layout === "cinema") {
      const i = this.cinemaIndex;
      return html`<div class="cinema">
        ${this.tile(this.clips[i], i)}
        ${
          this.clips.length > 1
            ? html`<div class="filmstrip">
                ${this.clips.map(
                  (clip, n) =>
                    html`<button
                      type="button"
                      data-index=${n}
                      aria-pressed=${n === i ? "true" : "false"}
                      aria-label=${clip.heading || this.t("المقطع ", "Video ") + (n + 1)}
                      @click=${() => this.moveRail(n)}
                    >
                      ${this.poster(clip, "cover", false, n)}
                    </button>`
                )}
              </div>`
            : nothing
        }
      </div>`;
    }
    const grid = this.layout === "grid";
    return html`<div
        class=${grid ? "grid" : "rail"}
        ?data-focus=${this.focusCards}
        @scroll=${this.railScroll}
        @pointerdown=${this.startDrag}
        @pointermove=${this.dragRail}
        @pointerup=${this.endDrag}
        @pointercancel=${this.endDrag}
        @lostpointercapture=${this.endDrag}
      >
        ${this.clips.map((clip, i) => this.tile(clip, i))}
      </div>
      ${
        this.layout === "circles" && !this.overlay && this.active >= 0
          ? html`<div class="inline-circles">
              ${this.stage(this.clips[this.active], this.active)}
            </div>`
          : nothing
      }`;
  }

  private styleVars() {
    const c = this.config!;
    const cols = Math.min(3, Math.max(1, Math.round(this._num(c.gkv_columns, 2))));
    const desktopCols = this._pickValue<string>(c.gkv_columns_desktop, "inherit");
    const dCols =
      desktopCols === "inherit"
        ? cols
        : Math.min(6, Math.max(1, Math.round(this._num(c.gkv_columns_desktop, cols))));
    const mobile = ratio(this._pickValue<string>(c.gkv_ratio, "2/3"), "2/3");
    const desktop = this._pickValue<string>(c.gkv_ratio_desktop, "inherit");
    const dRatio = desktop === "inherit" ? mobile : ratio(desktop, mobile);
    const px = (value: number, min: number, max: number) =>
      Math.max(min, Math.min(max, value)) + "px";
    return [
      ...resolveSectionSpacing(c, this._pickValue),
      "--cols-m:" + cols,
      "--cols-d:" + dCols,
      "--ratio-m:" + mobile,
      "--ratio-d:" + dRatio,
      "--gap:" + px(this._num(c.gkv_gap, 12), 0, 32),
      "--radius:" + px(this._num(c.gkv_radius, 18), 0, 40),
      "--size:" + px(this._num(c.gkv_diameter, 104), 64, 164),
      "--focus-width:" + px(this._num(c.gkv_focus_width, 276), 160, 500),
      "--ink:" + color(c.gkv_foreground, "#221D2C"),
      "--paper:" + color(c.gkv_background, "#FFFFFF"),
      "--accent:" + color(c.gkv_accent, "#6544E8"),
    ].join(";");
  }

  private stage(clip: Clip, i: number) {
    const chosen = this._pickValue<string>(this.config?.gkv_fit, "auto");
    const fit = chosen === "auto" ? (this.stories || this.reels ? "cover" : "contain") : chosen;
    const label = clip.heading || this.t("مقطع ", "Video ") + (i + 1);
    const playLabel = this.failed
      ? this.t("إعادة المحاولة", "Retry")
      : this.playing
        ? this.t("إيقاف مؤقت", "Pause")
        : this.t("تشغيل", "Play");
    const showProgress = this.config?.gkv_progress !== false;
    return keyed(
      i,
      html`<div class="stage" data-fit=${fit}>
        ${fit === "blur" && clip.poster ? html`<img class="blur" src=${clip.poster} alt="" />` : nothing}
        <video
          class="player"
          playsinline
          preload="auto"
          aria-label=${label}
          poster=${clip.poster || nothing}
          src=${clip.src}
          .muted=${this.muted}
          @playing=${() => {
            this.playing = true;
            this.failed = false;
          }}
          @pause=${(e: Event) => {
            if (e.target === this.player) this.playing = false;
          }}
          @error=${(e: Event) => {
            if (e.target === this.player) {
              this.playing = false;
              this.failed = true;
            }
          }}
          @ended=${this.onEnd}
          @timeupdate=${this.progress}
          @loadedmetadata=${this.onMetadata}
        ></video>
        <button
          class="surface"
          type="button"
          aria-label=${playLabel}
          @pointerdown=${this.hold}
          @pointerup=${this.releaseHold}
          @pointercancel=${this.releaseHold}
          @pointerleave=${this.releaseHold}
          @contextmenu=${(e: Event) => {
            if (this.stories) e.preventDefault();
          }}
          @click=${this.tap}
        >
          ${!this.playing ? html`<span class="play-icon">${icon(this.failed ? "retry" : "play")}</span>` : nothing}
          ${this.failed ? html`<span role="status">${this.t("تعذّر تشغيل الفيديو", "Video unavailable")}</span>` : nothing}
        </button>
        ${
          this.stories && showProgress
            ? html`<div class="segments" aria-hidden="true">
                ${this.clips.map((_, n) => html`<i class=${n < i ? "done" : n === i ? "now" : ""}></i>`)}
              </div>`
            : nothing
        }
        <div class="player-top">
          <button
            type="button"
            class="round dismiss"
            aria-label=${this.t("إغلاق", "Close")}
            @click=${this.closePlayer}
          >
            ${icon("close")}
          </button>
          ${this.overlay ? html`<span class="count" dir="ltr">${i + 1} / ${this.clips.length}</span>` : nothing}
          <button
            type="button"
            class="round sound"
            aria-label=${this.muted ? this.t("تشغيل الصوت", "Unmute") : this.t("كتم الصوت", "Mute")}
            @click=${this.mute}
          >
            ${icon(this.muted ? "mute" : "sound")}
          </button>
        </div>
        <div class="player-bottom">
          ${
            this.overlay
              ? html`<div class="copy" aria-live="polite">
                  ${clip.heading ? html`<strong>${clip.heading}</strong>` : nothing}
                  ${clip.details ? html`<p>${clip.details}</p>` : nothing}
                </div>`
              : nothing
          }
          ${this.productLink(clip, "viewer")}
          <div class="controls">
            <button
              type="button"
              class="round play"
              @click=${this.togglePlayback}
              aria-label=${playLabel}
            >
              ${icon(this.playing ? "pause" : "play")}
            </button>
            ${
              showProgress
                ? html`<time dir="ltr">0:00 / 0:00</time>
                    <input
                      type="range"
                      aria-label=${this.t("تقدّم الفيديو", "Seek")}
                      dir="ltr"
                      min="0"
                      max="1000"
                      value="0"
                      @input=${this.seek}
                    />`
                : nothing
            }
            ${
              !this.overlay
                ? html`<button
                    type="button"
                    class="round enlarge"
                    @click=${this.expand}
                    aria-label=${this.t("تكبير المشغّل", "Expand player")}
                  >
                    ${icon("expand")}
                  </button>`
                : nothing
            }
          </div>
        </div>
      </div>`
    );
  }

  private onSwipeStart(e: TouchEvent) {
    if (this.reels || e.touches.length !== 1) return;
    const t = e.touches[0];
    this.swipeClose = { x: t.clientX, y: t.clientY, active: false, dy: 0 };
  }

  private onSwipeMove(e: TouchEvent) {
    const sw = this.swipeClose;
    if (!sw || this.reels || e.touches.length !== 1) return;
    const t = e.touches[0];
    const dx = t.clientX - sw.x;
    const dy = t.clientY - sw.y;
    if (!sw.active) {
      if (dy > 14 && dy > Math.abs(dx) * 1.4) {
        sw.active = true;
        this.clearHold();
      } else if (Math.abs(dx) > 14 || dy < -10) {
        this.swipeClose = undefined;
        return;
      } else return;
    }
    sw.dy = Math.max(0, dy);
    const stage = this.renderRoot.querySelector<HTMLElement>("dialog .stage:not(.ghost)");
    if (stage) {
      stage.classList.add("swiping");
      stage.style.transform = `translateY(${sw.dy}px) scale(${Math.max(0.88, 1 - sw.dy / 900)})`;
      stage.style.opacity = String(Math.max(0.45, 1 - sw.dy / 500));
    }
  }

  private onSwipeEnd() {
    const sw = this.swipeClose;
    this.swipeClose = undefined;
    const stage = this.renderRoot.querySelector<HTMLElement>("dialog .stage:not(.ghost)");
    if (stage) {
      stage.classList.remove("swiping");
      stage.style.transform = "";
      stage.style.opacity = "";
    }
    if (sw?.active && sw.dy > 90) this.closePlayer();
  }

  private dialog() {
    if (!this.overlay) return nothing;
    return html`<dialog
      aria-label=${this.t("مشغّل الفيديو", "Video player")}
      data-mode=${this.expanded ? "lightbox" : this.viewer}
      @cancel=${(e: Event) => {
        e.preventDefault();
        this.closePlayer();
      }}
      @touchstart=${this.onSwipeStart}
      @touchmove=${this.onSwipeMove}
      @touchend=${this.onSwipeEnd}
      @touchcancel=${this.onSwipeEnd}
    >
      <div class="feed" @scroll=${this.feedScroll} @wheel=${this.wheel}>
        ${this.clips.map(
          (clip, i) =>
            html`<div
              class="slide"
              ?inert=${i !== this.active}
              @click=${(e: MouseEvent) => {
                if (e.target === e.currentTarget) this.closePlayer();
              }}
            >
              ${
                i === this.active
                  ? this.stage(clip, i)
                  : Math.abs(i - this.active) === 1
                    ? html`<div class="stage ghost">${this.poster(clip, "cover", true)}</div>`
                    : nothing
              }
            </div>`
        )}
      </div>
      ${this.arrows(this.active, this.clips.length - 1, true)}
    </dialog>`;
  }

  render() {
    if (!this.config || !this.clips.length) return nothing;
    const c = this.config;
    const localizedTitle = this.localizedString(c.gkv_title);
    const localizedTagline = this.localizedString(c.gkv_tagline);
    const cinema = this.layout === "cinema";
    const index = cinema ? this.cinemaIndex : this.page;
    const last = cinema ? this.clips.length - 1 : this.lastPage;
    const nav = this.arrows(index, last);
    return html`<section
      dir=${this.rtl ? "rtl" : "ltr"}
      style=${this.styleVars()}
      data-layout=${this.layout}
      data-ring=${this._pickValue(c.gkv_ring, "gradient")}
      data-align=${this._pickValue(c.gkv_alignment, "start")}
      @keydown=${this.keyPress}
      aria-label=${localizedTitle || this.t("معرض الفيديو", "Video gallery")}
    >
      <div class="wrap">
        ${
          localizedTitle || localizedTagline || nav !== nothing
            ? html`<header>
                <div class="heading">
                  ${localizedTagline ? html`<div class="tagline">${localizedTagline}</div>` : nothing}
                  ${localizedTitle ? html`<h2>${localizedTitle}</h2>` : nothing}
                </div>
                ${nav}
              </header>`
            : nothing
        }
        ${this.gallery()} ${this.pagination(index, last)}
      </div>
      ${this.dialog()}
    </section>`;
  }
}
