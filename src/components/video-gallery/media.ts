import { html } from "lit";

/** Content fields are merchant input. Reject script URLs and non-web schemes. */
export function mediaUrl(value: unknown, image = false): string {
  if (typeof value !== "string") return "";
  const raw = value.trim();
  if (image && /^data:image\/(?:webp|png|jpe?g|gif|avif);base64,/i.test(raw)) return raw;
  if (!/^(?:https?:\/\/|\/(?!\/))/i.test(raw)) return "";
  try {
    const url = new URL(raw, document.baseURI);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

export function color(value: string | undefined, fallback: string) {
  return value && /^#[\da-f]{6}$/i.test(value) ? value : fallback;
}

export function ratio(value: string, fallback: string) {
  return ["9/16", "2/3", "4/5", "1/1", "16/9"].includes(value) ? value : fallback;
}

export function timeLabel(seconds: number) {
  const t = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}

const paths = {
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
  retry: "M3 11a9 9 0 1 1 2 7M3 5v6h6",
};

export function icon(id: keyof typeof paths) {
  const solid = id === "play" || id === "pause";
  return html`<svg
    aria-hidden="true"
    width="22"
    height="22"
    viewBox="0 0 24 24"
    stroke-linejoin="round"
    stroke-linecap="round"
    stroke-width="1.85"
    stroke=${solid ? "none" : "currentColor"}
    fill=${solid ? "currentColor" : "none"}
  >
    <path d=${paths[id]}></path>
  </svg>`;
}
