import { css } from "lit";

export const galleryStyles = css`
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
`;
