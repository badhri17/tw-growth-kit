import { css } from "lit";

export const playerStyles = css`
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
