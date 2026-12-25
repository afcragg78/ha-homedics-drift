// Drift table card. Loaded by the integration; no separate frontend install.
// Frosted studio glass layout with Mini, Medium, and Full sizes.

import { resolveDriftEntities } from "./drift-table-resolve.js";


const SWATCHES = [
  ["Ice Cyan", [120, 196, 255]],
  ["Warm White", [255, 224, 180]],
  ["Mint", [94, 230, 196]],
  ["Deep Blue", [64, 128, 255]],
  ["Violet", [168, 118, 255]],
  ["Soft Amber", [255, 176, 92]],
  ["Rose", [244, 114, 168]],
  ["Pure White", [240, 246, 255]],
];

const WEATHER_CONDITIONS = [
  ["sunny", "Sunny"],
  ["partlycloudy", "Partly Cloudy"],
  ["cloudy", "Cloudy"],
  ["clear_night", "Clear Night"],
  ["rain", "Rain"],
  ["heavy_rain", "Heavy Rain"],
  ["thunderstorm", "Thunderstorm"],
  ["snow", "Snow"],
  ["sleet", "Sleet"],
  ["hail", "Hail"],
  ["fog", "Fog"],
  ["windy", "Windy"],
  ["hot", "Hot"],
  ["cold", "Cold"],
  ["alert", "Weather Alert"],
];

const ICONS = {
  prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6v12"/><path d="M18 6l-9 6 9 6V6z" fill="currentColor" stroke="none"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6v12"/><path d="M6 6l9 6-9 6V6z" fill="currentColor" stroke="none"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5-11-6.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="5.5" width="4" height="13" rx="1.2"/><rect x="13.5" y="5.5" width="4" height="13" rx="1.2"/></svg>',
  power: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"><path d="M12 3.5v8"/><path d="M6.8 6.8a7.5 7.5 0 1 0 10.4 0"/></svg>',
  stopAfter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="8.5"/><rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor" stroke="none"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>',
  speed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4.5 16.5a8.5 8.5 0 1 1 15 0"/><path d="M12 14l4-4.5"/><circle cx="12" cy="14" r="1.4" fill="currentColor"/></svg>',
  palette: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.3-1-1.6-1-2.6 0-.8.7-1.4 1.6-1.4h1.8a4.3 4.3 0 0 0 4.3-4.3c0-3.9-3.8-7-8.5-7z"/><circle cx="7.6" cy="11" r=".9" fill="currentColor"/><circle cx="10" cy="7.4" r=".9" fill="currentColor"/><circle cx="14.2" cy="7.4" r=".9" fill="currentColor"/><circle cx="16.6" cy="10.8" r=".9" fill="currentColor"/></svg>',
  sparkle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M11 3.5c.6 4.2 2.3 5.9 6.5 6.5-4.2.6-5.9 2.3-6.5 6.5-.6-4.2-2.3-5.9-6.5-6.5 4.2-.6 5.9-2.3 6.5-6.5z"/><path d="M18.5 15.5c.3 1.8 1 2.5 2.8 2.8-1.8.3-2.5 1-2.8 2.8-.3-1.8-1-2.5-2.8-2.8 1.8-.3 2.5-1 2.8-2.8z"/></svg>',
  broom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3.5L10.2 10.5"/><path d="M6.2 12.2c2.6-1.6 6-.9 7.8 1.3l-2.2 6.9H4.6l1.6-8.2z"/><path d="M7.5 16.5l-.6 3.8M10.2 16.5l-.4 3.8"/></svg>',
  dots: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5.5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18.5" cy="12" r="1.6"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
  chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.2s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.6c0 5.6-7.5 10-7.5 10z"/></svg>',
  cloud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18h10.5a3.5 3.5 0 0 0 .4-7A5.5 5.5 0 0 0 7.3 9.6 4.2 4.2 0 0 0 7 18z"/></svg>',
  photo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="14" rx="2.2"/><circle cx="9" cy="10" r="1.6"/><path d="M4.5 17.5l5-5 3.5 3.5 2.5-2.5 4 4"/></svg>',
  shuffle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 7h3.2c4.8 0 5.8 10 10.6 10h3.2"/><path d="M3.5 17h3.2c1.9 0 3.2-1.6 4.3-3.4M13 10.3c1.2-1.8 2.4-3.3 4.3-3.3h3.2"/><path d="M18.3 4.6L20.7 7l-2.4 2.4M18.3 14.6l2.4 2.4-2.4 2.4"/></svg>',
  bluetooth: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7l10 10-5 4V3l5 4L7 17"/></svg>',
};

function escapeHtml(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function slugify(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Outfit:wght@300;400;500;600&display=swap');

:host {
  display: block;
  color-scheme: dark;
  --ha-card-background: transparent;
  --ha-card-border-width: 0;
  --ha-card-box-shadow: none;
  --drift-cyan: #5dade2;
  --drift-cyan-bright: #7cc6f5;
  --drift-mint: #5ee6c4;
  --drift-text: #f3f7fb;
  --drift-text-soft: #b9c8d6;
  --drift-text-muted: #b8cbe0;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  -webkit-font-smoothing: antialiased;
  text-rendering: geometricPrecision;
}

ha-card {
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  padding: 0 !important;
  overflow: visible !important;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  -webkit-tap-highlight-color: transparent;
}

button, input, select, textarea {
  font-family: inherit;
  color: inherit;
  color-scheme: dark;
}

.drift-shell, .drift-shell * {
  color-scheme: dark;
}

.drift-shell {
  position: relative;
  border-radius: 26px;
  overflow: hidden;
  color: #e8edf3;
  background:
    radial-gradient(95% 45% at 50% 14%, rgba(120, 170, 220, 0.26), rgba(0, 0, 0, 0) 70%),
    linear-gradient(165deg, rgba(52, 72, 99, 0.96) 0%, rgba(38, 54, 77, 0.97) 55%, rgba(29, 43, 62, 0.98) 100%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.10),
    inset 0 0 0 1px rgba(255, 255, 255, 0.06),
    0 24px 50px -22px rgba(0, 0, 0, 0.85);
}

.drift-shell::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.045), rgba(255, 255, 255, 0) 18%);
  pointer-events: none;
  z-index: 0;
}

.drift-inner {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
}

.notice-bar {
  margin: 14px 20px 0;
  padding: 10px 14px;
  border-radius: 12px;
  background: rgba(93, 173, 226, 0.12);
  border: 1px solid rgba(93, 173, 226, 0.30);
  color: #d8ecf9;
  font-size: 12.5px;
  line-height: 1.4;
}

/* ===== Header ===== */
.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px 0;
}

.top .eyebrow {
  font-size: 10.5px;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: #5dade2;
  font-weight: 600;
}

.top h2 {
  font-family: 'Outfit', 'Inter', sans-serif;
  font-weight: 400;
  font-size: 25px;
  letter-spacing: -0.01em;
  color: #f3f7fb;
  margin-top: 3px;
  line-height: 1.15;
}

.status-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  color: #b9c8d6;
  letter-spacing: 0.02em;
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #5ee6c4;
  box-shadow: 0 0 8px 1px rgba(94, 230, 196, 0.85);
  flex: none;
}

.status-dot.paused {
  background: #7cc6f5;
  box-shadow: 0 0 8px 1px rgba(124, 198, 245, 0.8);
}

.status-dot.standby {
  background: #6c7f92;
  box-shadow: none;
}

.status-dot.offline {
  background: #e06c75;
  box-shadow: 0 0 8px 1px rgba(224, 108, 117, 0.7);
}

.header-count {
  font-size: 12.5px;
  color: #b8cbe0;
  padding-bottom: 3px;
  align-self: flex-end;
}

.header-count b {
  color: #e6eef5;
  font-weight: 500;
}

/* ===== Option C Tactile Sand Bowl ===== */
.stage {
  padding: 16px 0 6px;
  position: relative;
  display: flex;
  justify-content: center;
}

.bowl {
  position: relative;
  width: min(268px, 70vw);
  height: min(268px, 70vw);
  border-radius: 50%;
  --led: 120, 196, 255;
  margin: 0 auto;
  flex: none;
}

.bowl .halo {
  position: absolute;
  inset: -16%;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(var(--led), 0.22) 44%,
    rgba(var(--led), 0.09) 58%,
    rgba(var(--led), 0) 74%
  );
  filter: blur(10px);
  pointer-events: none;
  transition: opacity 0.35s ease;
}

.bowl.light-off .halo {
  opacity: 0.38;
}

.bowl .cast {
  position: absolute;
  left: 4%;
  right: 4%;
  bottom: -8%;
  height: 18%;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.85);
  filter: blur(18px);
  pointer-events: none;
}

.bowl .body {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background:
    radial-gradient(120% 90% at 50% -10%, rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0) 45%),
    radial-gradient(circle at 50% 40%, #343941 0%, #22262c 52%, #131619 100%);
  box-shadow:
    inset 0 1.5px 0 rgba(255, 255, 255, 0.30),
    inset 0 -2px 2px rgba(0, 0, 0, 0.75),
    inset 0 0 0 1px rgba(255, 255, 255, 0.05),
    0 2px 0 #05070a,
    0 4px 0 #0b0d11,
    0 26px 44px -14px rgba(0, 0, 0, 0.9),
    0 0 38px 2px rgba(var(--led), 0.20),
    0 0 0 1px rgba(0, 0, 0, 0.9);
}

.bowl .body::before {
  content: "";
  position: absolute;
  inset: 1.2%;
  border-radius: 50%;
  background: conic-gradient(
    from 200deg,
    rgba(255, 255, 255, 0) 0deg,
    rgba(255, 255, 255, 0.10) 30deg,
    rgba(255, 255, 255, 0.34) 55deg,
    rgba(255, 255, 255, 0.08) 80deg,
    rgba(255, 255, 255, 0) 110deg,
    rgba(255, 255, 255, 0) 200deg,
    rgba(255, 255, 255, 0.06) 225deg,
    rgba(255, 255, 255, 0.16) 250deg,
    rgba(255, 255, 255, 0.04) 275deg,
    rgba(255, 255, 255, 0) 300deg
  );
  -webkit-mask: radial-gradient(circle, transparent 0 95.5%, #000 96% 100%);
  mask: radial-gradient(circle, transparent 0 95.5%, #000 96% 100%);
}

.bowl .body::after {
  content: "";
  position: absolute;
  inset: 5.2%;
  border-radius: 50%;
  box-shadow:
    0 0 0 1px rgba(0, 0, 0, 0.9),
    0 -1px 0 rgba(255, 255, 255, 0.14),
    inset 0 1px 0 rgba(255, 255, 255, 0.10);
}

.bowl .led {
  position: absolute;
  inset: 5.6%;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(0, 0, 0, 0) 0 90%,
    rgba(var(--led), 0.22) 95%,
    rgba(var(--led), 0.55) 100%
  );
  box-shadow:
    0 0 0 1.6px rgba(var(--led), 0.95),
    0 0 6px 1px rgba(var(--led), 0.75),
    0 0 18px 4px rgba(var(--led), 0.30),
    inset 0 0 0 1px rgba(0, 0, 0, 0.6),
    inset 0 0 10px 2px rgba(var(--led), 0.45);
  transition: opacity 0.35s ease;
}

.bowl.light-off .led {
  opacity: 0.42;
}

.bowl .well {
  position: absolute;
  inset: 6.6%;
  border-radius: 50%;
  background: radial-gradient(circle at 50% 38%, #1d2025, #0a0c0f 82%);
  box-shadow:
    inset 0 4px 9px rgba(0, 0, 0, 0.95),
    inset 0 -1px 0 rgba(255, 255, 255, 0.10),
    inset 0 0 0 1px rgba(0, 0, 0, 0.8);
  overflow: hidden;
}

.bowl canvas.sand-canvas,
.bowl img.art {
  position: absolute;
  inset: 7.6%;
  width: 84.8%;
  height: 84.8%;
  border-radius: 50%;
  display: block;
  object-fit: cover;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.6));
}

.bowl .sandshade {
  position: absolute;
  inset: 7.6%;
  border-radius: 50%;
  pointer-events: none;
  background:
    radial-gradient(circle at 50% 50%, rgba(0, 0, 0, 0) 78%, rgba(0, 0, 0, 0.20) 93%, rgba(0, 0, 0, 0.48) 100%),
    linear-gradient(165deg, rgba(255, 255, 255, 0.09) 0%, rgba(255, 255, 255, 0) 32%, rgba(0, 0, 0, 0) 72%, rgba(0, 0, 0, 0.10) 100%);
  box-shadow:
    inset 0 0 0 1px rgba(60, 40, 20, 0.35),
    inset 0 3px 7px rgba(30, 18, 8, 0.38),
    inset 0 -1px 0 rgba(255, 240, 210, 0.18);
}

.bowl .glass {
  position: absolute;
  inset: 7.6%;
  border-radius: 50%;
  pointer-events: none;
  background: linear-gradient(205deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 22%, rgba(255, 255, 255, 0) 38%);
}

/* ===== Now Drawing Metadata ===== */
.meta {
  text-align: center;
  margin-top: 18px;
  padding: 0 20px;
}

.meta .eyebrow {
  font-size: 10.5px;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: #b8cbe0;
  font-weight: 600;
}

.meta h3 {
  font-family: 'Outfit', 'Inter', sans-serif;
  font-weight: 400;
  font-size: 27px;
  color: #f4f8fb;
  margin-top: 5px;
  letter-spacing: -0.005em;
  line-height: 1.18;
}

.meta .sub {
  font-size: 12.5px;
  color: #b8cbe0;
  margin-top: 5px;
  letter-spacing: 0.02em;
}

.meta .sub b {
  color: #cfe6f7;
  font-weight: 500;
}

/* ===== Transport Controls ===== */
.trans {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  margin: 22px 20px 0;
  align-items: center;
}

.tb {
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: #c3d0dc;
  padding: 4px 0;
  transition: transform 0.14s ease, opacity 0.2s ease, color 0.2s ease;
}

.tb:active:not(:disabled) {
  transform: scale(0.93);
}

.tb:disabled {
  opacity: 0.36;
  cursor: default;
}

.tb svg {
  width: 22px;
  height: 22px;
}

.tb span {
  font-size: 11px;
  letter-spacing: 0.02em;
  color: #b8cbe0;
  white-space: nowrap;
}

.tb.main {
  color: #eaf6ff;
}

.tb.main .ring {
  width: 58px;
  height: 58px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: -8px 0 -4px;
  background: radial-gradient(circle at 50% 30%, rgba(120, 190, 240, 0.28), rgba(60, 110, 160, 0.12) 70%);
  box-shadow:
    inset 0 0 0 1px rgba(150, 210, 255, 0.55),
    inset 0 1px 0 rgba(255, 255, 255, 0.25),
    0 0 22px rgba(93, 173, 226, 0.35),
    0 8px 18px -8px rgba(0, 0, 0, 0.8);
}

.tb.main .ring svg {
  width: 24px;
  height: 24px;
}

.tb.on {
  color: #5ee6c4;
}

.tb.on svg {
  filter: drop-shadow(0 0 5px rgba(94, 230, 196, 0.7));
}

.tb.on span {
  color: #9feeda;
}

.tb.cyan-on {
  color: #7cc6f5;
}

.tb.cyan-on svg {
  filter: drop-shadow(0 0 5px rgba(124, 198, 245, 0.7));
}

.tb.cyan-on span {
  color: #bfe4fc;
}

/* ===== Frosted Glass Slider Panel ===== */
.panel {
  margin: 22px 18px 0;
  border-radius: 22px;
  padding: 18px 20px 6px;
  position: relative;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.11), rgba(255, 255, 255, 0.06));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.16),
    inset 0 0 0 1px rgba(255, 255, 255, 0.06),
    0 18px 30px -18px rgba(0, 0, 0, 0.8);
}

.sl {
  padding: 0 0 16px;
}

.sl .hd {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 11px;
}

.sl .hd .n {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 13.5px;
  color: #dbe5ee;
  font-weight: 500;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
}

.sl .hd .n svg {
  width: 16px;
  height: 16px;
  color: #9fb6c9;
}

.sl .hd .v {
  font-family: 'Outfit', 'Inter', sans-serif;
  font-size: 14px;
  color: #f1f6fa;
  font-variant-numeric: tabular-nums;
}

.sl .hd .v small {
  font-size: 11px;
  color: #b8cbe0;
  margin-left: 1px;
}

.slider-art {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  display: block;
  pointer-events: none;
  color-scheme: dark;
}

.slider-wrap {
  position: relative;
  height: 26px;
  display: flex;
  align-items: center;
}

.track {
  position: relative;
  width: 100%;
  height: 6px;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.18);
  box-shadow: inset 0 1px 1px rgba(0, 0, 0, 0.5);
  pointer-events: none;
}

.track .f {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  border-radius: 2px;
  background: linear-gradient(90deg, #3f8fc9, #7cc6f5);
  box-shadow: 0 0 10px rgba(93, 173, 226, 0.55);
}

.track .k {
  position: absolute;
  top: 50%;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  background: radial-gradient(circle at 40% 35%, #ffffff, #cfe6f7 60%, #9cc3df);
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.4),
    0 2px 6px rgba(0, 0, 0, 0.6),
    0 0 12px rgba(124, 198, 245, 0.6);
}

.slider-input {
  position: absolute;
  inset: 0;
  width: 100% !important;
  height: 100% !important;
  opacity: 0 !important;
  cursor: pointer;
  margin: 0 !important;
  padding: 0 !important;
  border: 0 !important;
  background: transparent !important;
  -webkit-appearance: none !important;
  appearance: none !important;
}

.slider-input::-webkit-slider-runnable-track {
  height: 4px !important;
  border-radius: 2px !important;
  background: linear-gradient(90deg, #3f8fc9 0%, #7cc6f5 var(--fill, 0%), rgba(255, 255, 255, 0.09) var(--fill, 0%), rgba(255, 255, 255, 0.09) 100%) !important;
}
.slider-input::-webkit-slider-thumb {
  -webkit-appearance: none !important;
  appearance: none !important;
  width: 16px !important;
  height: 16px !important;
  margin-top: -6px !important;
  border-radius: 50% !important;
  border: 0 !important;
  background: radial-gradient(circle at 40% 35%, #ffffff, #e6f3fc 60%, #bcdcf2) !important;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.4), 0 2px 6px rgba(0, 0, 0, 0.6), 0 0 12px rgba(124, 198, 245, 0.6) !important;
}
.slider-input::-moz-range-track {
  height: 4px !important;
  border-radius: 2px !important;
  background: rgba(255, 255, 255, 0.09) !important;
}
.slider-input::-moz-range-progress {
  height: 4px !important;
  border-radius: 2px !important;
  background: linear-gradient(90deg, #3f8fc9, #7cc6f5) !important;
}
.slider-input::-moz-range-thumb {
  width: 16px !important;
  height: 16px !important;
  border-radius: 50% !important;
  border: 0 !important;
  background: #ffffff !important;
  box-shadow: 0 0 12px rgba(124, 198, 245, 0.6) !important;
}

.track .f {
  background: linear-gradient(90deg, #3f8fc9, #7cc6f5) !important;
}
.track .k {
  background: radial-gradient(circle at 40% 35%, #ffffff, #e6f3fc 60%, #bcdcf2) !important;
}

.slider-input:disabled {
  cursor: default;
}

.sl.disabled {
  opacity: 0.45;
}

/* ===== Main Tab Bar ===== */
.tabs {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  margin: 18px 22px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
}

.tab {
  background: none;
  border: none;
  cursor: pointer;
  position: relative;
  text-align: center;
  padding: 12px 0 13px;
  font-size: 13.5px;
  color: #b8cbe0;
  letter-spacing: 0.01em;
  transition: color 0.18s ease;
}

.tab.on {
  color: #f1f6fa;
  font-weight: 500;
}

.tab.on::after {
  content: "";
  position: absolute;
  left: 20%;
  right: 20%;
  bottom: -1px;
  height: 2px;
  border-radius: 2px;
  background: #5dade2;
  box-shadow: 0 0 10px rgba(93, 173, 226, 0.9);
}

/* ===== Quick Actions Row ===== */
.quick {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  padding: 14px 20px 10px;
}

.q {
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  color: #aebecd;
  padding: 4px 0;
  transition: color 0.18s ease, transform 0.14s ease;
}

.q:active:not(:disabled) {
  transform: scale(0.94);
}

.q:disabled {
  opacity: 0.36;
  cursor: default;
}

.q svg {
  width: 20px;
  height: 20px;
}

.q span {
  font-size: 11px;
  color: #b8cbe0;
  white-space: nowrap;
}

.q.active {
  color: #7cc6f5;
}

.q.active span {
  color: #cfe6f7;
}

/* ===== Inline Frosted Drawer (Light Color / Create / More) ===== */
.drawer {
  margin: 8px 18px 4px;
  border-radius: 20px;
  padding: 16px 18px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.10), rgba(255, 255, 255, 0.055));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.15),
    inset 0 0 0 1px rgba(255, 255, 255, 0.06),
    0 16px 28px -18px rgba(0, 0, 0, 0.85);
}

.drawer-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.drawer-hd .title {
  font-size: 11px;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: #b8cbe0;
  font-weight: 600;
}

.text-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 12px;
  color: #5dade2;
  font-weight: 500;
  padding: 2px 4px;
}

.text-btn:disabled {
  opacity: 0.4;
  cursor: default;
}

.swatches {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px 8px;
  margin-bottom: 14px;
}

.sw-item {
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
}

.sw-dot {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  position: relative;
  box-shadow:
    inset 0 0 0 1px rgba(255, 255, 255, 0.28),
    0 3px 8px rgba(0, 0, 0, 0.65);
}

.sw-item.on .sw-dot::after {
  content: "";
  position: absolute;
  inset: -5px;
  border-radius: 50%;
  box-shadow: 0 0 0 1.5px #7cc6f5, 0 0 10px rgba(124, 198, 245, 0.55);
}

.sw-lbl {
  font-size: 10.5px;
  color: #9bb0c4;
}

/* Form fields inside drawers / Weather / Photo */
.field-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 12px;
}

.field-label {
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #b8cbe0;
  font-weight: 600;
}

.studio-input,
.studio-select,
.studio-textarea {
  width: 100%;
  background: rgba(7, 12, 19, 0.55);
  border: 1px solid rgba(255, 255, 255, 0.10);
  border-radius: 12px;
  padding: 10px 12px;
  color: #f1f6fa;
  font-size: 13px;
  outline: none;
  transition: border-color 0.18s ease;
}

.studio-input:focus,
.studio-select:focus,
.studio-textarea:focus {
  border-color: rgba(93, 173, 226, 0.65);
}

.studio-textarea {
  min-height: 64px;
  resize: vertical;
}

.studio-select option {
  background: #101722;
  color: #f1f6fa;
}

.btn-row {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}

.studio-btn {
  flex: 1;
  min-width: 110px;
  border: none;
  cursor: pointer;
  border-radius: 12px;
  padding: 10px 14px;
  font-size: 12.5px;
  font-weight: 500;
  letter-spacing: 0.01em;
  background: linear-gradient(180deg, rgba(93, 173, 226, 0.28), rgba(63, 143, 201, 0.18));
  color: #eaf6ff;
  box-shadow: inset 0 0 0 1px rgba(124, 198, 245, 0.45);
  transition: transform 0.12s ease, opacity 0.18s ease;
}

.studio-btn:active:not(:disabled) {
  transform: scale(0.97);
}

.studio-btn:disabled {
  opacity: 0.38;
  cursor: default;
}

.studio-btn.subtle {
  background: rgba(255, 255, 255, 0.05);
  color: #c8d6e3;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.10);
}

.choice-row {
  display: flex;
  gap: 8px;
  align-items: center;
}

.choice-row .studio-select {
  flex: 1;
}

.choice-row .studio-btn {
  flex: none;
  min-width: 72px;
  padding: 9px 12px;
}

.progress-bar {
  height: 6px;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.18);
  overflow: hidden;
  margin-top: 8px;
}

.progress-bar > span {
  display: block;
  height: 100%;
  border-radius: 2px;
  background: linear-gradient(90deg, #3f8fc9, #7cc6f5);
  transition: width 0.25s ease;
}

.helper-note {
  font-size: 11.5px;
  color: #b8cbe0;
  margin-top: 6px;
  min-height: 16px;
}

/* ===== From Your Library Strip (Player) ===== */
.upnext {
  margin: 12px 22px 22px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
}

.upnext .hd {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin: 0 2px 14px;
}

.upnext .hd .n {
  font-size: 11px;
  letter-spacing: 0.26em;
  text-transform: uppercase;
  color: #b8cbe0;
  font-weight: 600;
}

.upnext .hd .c {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 12px;
  color: #5dade2;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 0;
}

.upnext .hd .c svg {
  width: 13px;
  height: 13px;
}

.upnext .row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 11px;
}

/* ===== Miniature Sand Bowl Thumbnails ===== */
.th {
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 0;
  text-align: center;
}

.th .tw {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  max-width: 102px;
  border-radius: 50%;
}

.upnext .th .tw {
  max-width: 72px;
}

.upnext .th .ring {
  inset: -4px;
}

.th img,
.th .th-fallback {
  width: 100%;
  height: 100%;
  display: block;
  border-radius: 50%;
  object-fit: cover;
  box-shadow:
    0 0 0 3px #1a1f27,
    0 0 0 4px rgba(255, 255, 255, 0.10),
    0 0 0 5px rgba(0, 0, 0, 0.8),
    0 6px 10px rgba(0, 0, 0, 0.55);
}

.upnext .th img,
.upnext .th .th-fallback {
  box-shadow:
    0 0 0 2.5px #1a1f27,
    0 0 0 3.5px rgba(255, 255, 255, 0.10),
    0 0 0 4.5px rgba(0, 0, 0, 0.8),
    0 5px 9px rgba(0, 0, 0, 0.55);
}

.th .th-fallback {
  background: radial-gradient(circle at 42% 38%, #ebd3ad 0%, #c69a67 75%, #997044 100%);
}

.th .tl {
  font-size: 11.5px;
  color: #a9b8c6;
  text-align: center;
  letter-spacing: 0.01em;
  line-height: 1.24;
  max-width: 100%;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.upnext .th .tl {
  font-size: 11px;
}

.th.now .tl {
  color: #f1f6fa;
  font-weight: 500;
}

.th .ring {
  position: absolute;
  inset: -6px;
  border-radius: 50%;
  box-shadow: 0 0 0 1.5px #5dade2, 0 0 14px rgba(93, 173, 226, 0.65);
  pointer-events: none;
}

/* ===== Gallery View ===== */
.search {
  border-bottom: 1px solid rgba(255, 255, 255, 0.10);
  margin: 12px 24px 0;
  padding: 0 2px;
  height: 42px;
  display: flex;
  align-items: center;
  gap: 10px;
  color: #b8cbe0;
}

.search svg {
  width: 17px;
  height: 17px;
  flex: none;
}

.search input {
  flex: 1;
  background: none;
  border: none;
  outline: none;
  color: #eef4f9;
  font-size: 13.5px;
}

.search input::placeholder {
  color: #b8cbe0;
}

.cats {
  display: flex;
  gap: 14px;
  margin: 12px 22px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  overflow-x: auto;
  scrollbar-width: none;
}

.cats::-webkit-scrollbar {
  display: none;
}

.cat {
  background: none;
  border: none;
  cursor: pointer;
  position: relative;
  padding: 8px 0 12px;
  font-size: 12.5px;
  color: #b8cbe0;
  white-space: nowrap;
  flex: none;
}

.cat.on {
  color: #f1f6fa;
  font-weight: 500;
}

.cat.on::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  border-radius: 2px;
  background: #5dade2;
  box-shadow: 0 0 10px rgba(93, 173, 226, 0.9);
}

.sec {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin: 18px 24px 14px;
}

.sec .n {
  font-size: 11px;
  letter-spacing: 0.26em;
  text-transform: uppercase;
  color: #b8cbe0;
  font-weight: 600;
}

.sec .c {
  font-size: 11.5px;
  color: #6f8397;
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px 12px;
  padding: 0 20px 18px;
}

.gallery-bar {
  position: sticky;
  bottom: 12px;
  z-index: 6;
  margin: 4px 16px 18px;
  padding: 12px 16px;
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: rgba(44, 62, 86, 0.92);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    inset 0 0 0 1px rgba(255, 255, 255, 0.08),
    0 12px 28px -8px rgba(0, 0, 0, 0.85);
}

.gallery-bar .picked-info {
  min-width: 0;
  flex: 1;
}

.gallery-bar .picked-lbl {
  font-size: 10px;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: #b8cbe0;
  font-weight: 600;
}

.gallery-bar .picked-name {
  font-family: 'Outfit', 'Inter', sans-serif;
  font-size: 16px;
  color: #f3f7fb;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-top: 2px;
}

.icon-action {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.05);
  color: #aebecd;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.10);
  flex: none;
}

.icon-action svg {
  width: 18px;
  height: 18px;
}

.icon-action.loved {
  color: #f472b6;
  background: rgba(244, 114, 182, 0.14);
  box-shadow: inset 0 0 0 1px rgba(244, 114, 182, 0.45);
}

.icon-action.loved svg {
  fill: #f472b6;
}

.draw-pill {
  border: none;
  cursor: pointer;
  border-radius: 14px;
  padding: 10px 16px;
  font-size: 12.5px;
  font-weight: 500;
  color: #eaf6ff;
  background: linear-gradient(180deg, rgba(93, 173, 226, 0.34), rgba(63, 143, 201, 0.22));
  box-shadow: inset 0 0 0 1px rgba(124, 198, 245, 0.55), 0 0 16px rgba(93, 173, 226, 0.25);
  white-space: nowrap;
}

.draw-pill:disabled {
  opacity: 0.38;
  cursor: default;
}

/* ===== Weather & Photo Views ===== */
.subview-body {
  padding: 16px 20px 22px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-radius: 18px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.10), rgba(255, 255, 255, 0.055));
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.07);
}

.toggle-row .t-title {
  font-size: 14px;
  color: #eaf2f9;
  font-weight: 500;
}

.toggle-row .t-sub {
  font-size: 11.5px;
  color: #b8cbe0;
  margin-top: 2px;
}

.switch-btn {
  width: 46px;
  height: 26px;
  border-radius: 13px;
  border: none;
  cursor: pointer;
  position: relative;
  background: rgba(255, 255, 255, 0.14);
  transition: background 0.2s ease;
  flex: none;
}

.switch-btn::after {
  content: "";
  position: absolute;
  top: 3px;
  left: 3px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #e6eef5;
  transition: transform 0.2s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.4);
}

.switch-btn.on {
  background: rgba(94, 230, 196, 0.45);
  box-shadow: inset 0 0 0 1px rgba(94, 230, 196, 0.7);
}

.switch-btn.on::after {
  transform: translateX(20px);
  background: #5ee6c4;
}

.empty-state {
  grid-column: 1 / -1;
  text-align: center;
  padding: 28px 16px;
  color: #b8cbe0;
  font-size: 13px;
}

.photo-bowl-wrap {
  display: flex;
  justify-content: center;
  padding: 4px 0 2px;
}

.photo-bowl-wrap .bowl {
  width: min(196px, 52vw);
  height: min(196px, 52vw);
}


/* ===== Size modes: mini / medium / full ===== */
.size-btns { display: flex; align-items: center; gap: 8px; flex: none; }
.size-btns.stack { flex-direction: column; gap: 8px; }
.size-btn { padding: 0; }
.size-btn svg { width: 18px; height: 18px; }
.size-btn:active { transform: scale(0.92); }
.compact { grid-template-columns: 76px minmax(0, 1fr) auto; }

.medium { padding: 12px 12px 10px; }
.medium-top {
  display: grid;
  grid-template-columns: 138px minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
}
.medium-bowl {
  background: none; border: none; padding: 0; cursor: pointer;
  width: 138px; height: 138px;
  display: flex; align-items: center; justify-content: center;
}
.bowl.med { width: 136px; height: 136px; }
.medium-side { align-self: start; padding-top: 0; }
.medium-side .size-btns { flex-direction: column; gap: 8px; }
.medium-info { min-width: 0; display: flex; flex-direction: column; gap: 4px; align-self: stretch; justify-content: center; }
.medium-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 2px; }
.medium-head .eyebrow {
  font-size: 10px; letter-spacing: 0.26em; color: #8fc3ea; font-weight: 600;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.medium .size-btn { width: 32px; height: 32px; }
.medium-status {
  display: flex; align-items: center; gap: 7px;
  font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase;
  color: #b8cbe0; font-weight: 600;
}
.medium-title {
  background: none; border: none; padding: 0; cursor: pointer; text-align: left;
  font-family: 'Outfit', 'Inter', sans-serif;
  font-size: 21px; font-weight: 400; color: #f4f8fb; line-height: 1.15;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.medium-ctrls { margin-top: 8px; gap: 4px; }
.medium-panel { margin: 8px 0 0; padding: 9px 16px 0; border-radius: 18px; }
.medium-panel .sl { padding: 0 0 6px; }
.medium-panel .sl .hd { margin-bottom: 1px; }
.medium-panel .slider-wrap { height: 22px; }

/* ===== Compact collapsed state ===== */
.compact {
  display: grid;
  grid-template-columns: 76px minmax(0, 1fr) 36px;
  align-items: center;
  gap: 12px;
  padding: 12px 12px 12px 14px;
  min-height: 104px;
}
.compact-bowl {
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  width: 76px;
  height: 76px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.bowl.mini {
  width: 74px;
  height: 74px;
}
.compact-mid {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.compact-info {
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}
.compact-status {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #b8cbe0;
  font-weight: 600;
}
.compact-title {
  font-family: 'Outfit', 'Inter', sans-serif;
  font-size: 20px;
  font-weight: 400;
  color: #f4f8fb;
  line-height: 1.15;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}
.compact-ctrls {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 2px;
}
.cb {
  width: 34px;
  height: 34px;
  border: none;
  background: none;
  cursor: pointer;
  color: #c3d0dc;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border-radius: 50%;
}
.cb svg { width: 19px; height: 19px; }
.cb.main { width: 38px; height: 38px; color: #eaf6ff; }
.cb.main .ring {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle at 50% 30%, rgba(120, 190, 240, 0.28), rgba(60, 110, 160, 0.12) 70%);
  box-shadow: inset 0 0 0 1px rgba(150, 210, 255, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 0 16px rgba(93, 173, 226, 0.35);
}
.cb.main .ring svg { width: 18px; height: 18px; }
.cb.power.on { color: #5ee6c4; }
.cb.power.on svg { filter: drop-shadow(0 0 5px rgba(94, 230, 196, 0.7)); }
.cb:disabled { opacity: 0.36; cursor: default; }
.cb:active:not(:disabled) { transform: scale(0.92); }
.expand-btn, .collapse-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #cfe3f3;
  background: rgba(255, 255, 255, 0.07);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.12);
  flex: none;
}
.expand-btn svg, .collapse-btn svg { width: 20px; height: 20px; }
.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

`;

class DriftTableCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._tab = "player"; // player | gallery | weather | photo
    this._drawer = null;  // null | color | create | more
    this._category = "All";
    this._search = "";
    this._picked = "";
    this._mine = [];
    this._mineDevice = null;
    this._points = null;
    this._pathFor = null;
    this._viewRotation = 0;
    this._shownProgress = 0;
    this._dragField = null;
    this._toast = null;
    this._toastTimer = null;
    this._weatherCond = "sunny";
    this._weatherTemp = "72";
    this._photoPath = "";
    this._photoPrompt = "";
    this._photoName = "";
    this._photoRotate = 0;
    this._aiPrompt = "";
    this._importUrl = "";
    this._importStatus = "";
    this._rendered = false;
    this._art = {};
    this._pathCache = {};
    this._pathByName = {};
    this._pathFailedAt = {};
    this._pathPending = null;
    this._layers = {};
    this._displayProgress = null;
    this._haProgress = 0;
    this._raf = 0;
    this._grooveDirty = true;
  }

  setConfig(config) {
    this._config = { ...(config || {}) };
    // Size mode: mini | medium | full. default_size picks the starting size;
    // force_full locks the card at full size, start_expanded starts it full.
    const want = String(this._config.default_size || "").toLowerCase();
    const forced = this._config.force_full === true;
    const initial = forced || this._config.start_expanded === true
      ? "full"
      : (["mini", "medium", "full"].includes(want) ? want : "mini");
    if (this._size == null || forced || this._appliedInitialSize !== initial) {
      this._size = initial;
      this._appliedInitialSize = initial;
    }
    this._expanded = this._size === "full";
    const pref = String(this._config.default_size || "").toLowerCase();
    const compactDefault = pref === "medium" ? "medium" : "mini";
    if (this._compactPref == null || this._appliedCompactDefault !== compactDefault) {
      this._compactPref = compactDefault;
      this._appliedCompactDefault = compactDefault;
    }
    if (this._hass) this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) this._config = {};
    if (!this._rendered) {
      this._mount();
    }
    this._update();
  }

  getCardSize() {
    if (this._size === "full") return 12;
    if (this._size === "medium") return 6;
    return 3;
  }

  static getConfigForm() {
    return {
      schema: [
        {
          name: "device",
          selector: { device: {} },
          helper: "Pick the Drift device. With one table this can stay empty.",
        },
        { name: "entity", selector: { entity: {} } },
        { name: "name", selector: { text: {} } },
        { name: "title", selector: { text: {} } },
        {
          name: "default_size",
          selector: {
            select: {
              options: [
                { value: "mini", label: "Mini" },
                { value: "medium", label: "Medium" },
                { value: "full", label: "Full" },
              ],
              mode: "dropdown",
            },
          },
        },
        { name: "force_full", selector: { boolean: {} } },
        { name: "start_expanded", selector: { boolean: {} } },
      ],
      computeLabel: (schema) => ({
        device: "Drift Device",
        entity: "Drift Entity",
        name: "Name",
        title: "Title",
        default_size: "Starting Size",
        force_full: "Always Show Full Card",
        start_expanded: "Start Expanded",
      }[schema.name]),
      computeHelper: (schema) => ({
        entity: "Any entity on the Drift table. With one table this can stay empty.",
        name: "Optional card title. Existing dashboards that set name keep working.",
        title: "Optional card title. Used when name is empty.",
        default_size: "How the card looks when the dashboard opens. Mini is the small bar, Medium adds a bigger bowl with Brightness and Speed.",
        force_full: "Keeps the card full size and hides the size buttons.",
        start_expanded: "Open the card at Full size. Collapse still returns to the compact size.",
      }[schema.name]),
      assertConfig: (config) => {
        if (config.default_size != null && !["mini", "medium", "full"].includes(String(config.default_size))) {
          throw new Error("Starting Size must be mini, medium or full");
        }
      },
    };
  }

  static getStubConfig() {
    return {};
  }

  _heading() {
    const cfg = this._config || {};
    const title = String(cfg.name || cfg.title || "").trim();
    return title || "Sand Table";
  }

  _state(id) {
    if (!id || !this._hass || !this._hass.states || !this._hass.states[id]) return undefined;
    return this._hass.states[id].state;
  }

  _attr(id, key) {
    const s = id && this._hass && this._hass.states && this._hass.states[id];
    return s && s.attributes ? s.attributes[key] : undefined;
  }

  _call(domain, service, data) {
    if (!this._hass || !this._hass.callService) return;
    if (!data || (!data.entity_id && !data.device_id)) {
      this._showToast("That control is not on this table yet.");
      return;
    }
    return this._hass.callService(domain, service, data).catch((err) => {
      this._showToast((err && err.message) || "Command did not complete. Check that the table is on and connected.");
    });
  }

  _showToast(msg) {
    this._toast = msg;
    if (this._toastTimer) clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      this._toast = null;
      this._updateNotice();
    }, 5000);
    this._updateNotice();
  }

  _mount() {
    this._rendered = true;
    this.shadowRoot.innerHTML = `
      <style>${STYLES}</style>
      <ha-card>
        <div class="drift-shell">
          <div class="drift-inner">
            <div class="notice-bar" hidden></div>
            <div class="view-root"></div>
          </div>
        </div>
      </ha-card>
    `;
    this._noticeEl = this.shadowRoot.querySelector(".notice-bar");
    this._viewRoot = this.shadowRoot.querySelector(".view-root");
  }

  _resolve() {
    const hass = this._hass || {};
    return resolveDriftEntities(hass.entities || {}, this._config || {}, hass.states || {});
  }

  _tileImageMap(tiles, categories) {
    const byName = {};
    const names = Object.keys(categories || {});
    (tiles || []).forEach((id) => {
      const st = this._hass && this._hass.states && this._hass.states[id];
      if (!st || !st.attributes || !st.attributes.entity_picture) return;
      const friendly = (st.attributes.friendly_name || "").toLowerCase();
      for (const name of names) {
        const slug = slugify(name);
        if (friendly.endsWith(name.toLowerCase()) || (slug && id.endsWith("_" + slug))) {
          byName[name] = st.attributes.entity_picture;
        }
      }
    });
    return byName;
  }

  _orderedCategories(rawOrder, categories) {
    const present = new Set(Object.values(categories || {}));
    const priority = ["Showcase", "Tessellations", "Mazes & Fills"];
    const rest = (rawOrder || []).filter((c) => present.has(c) && !priority.includes(c));
    present.forEach((c) => {
      if (!priority.includes(c) && !rest.includes(c)) rest.push(c);
    });
    const out = ["All"];
    priority.forEach((c) => {
      if (present.has(c)) out.push(c);
    });
    rest.forEach((c) => out.push(c));
    out.push("My Patterns");
    return out;
  }

  _updateNotice() {
    if (!this._noticeEl) return;
    const msg = this._toast || this._resolvedNotice;
    this._noticeEl.hidden = !msg;
    if (msg) this._noticeEl.textContent = msg;
  }

  _update() {
    const resolved = this._resolve();
    this._found = resolved.found;
    this._deviceId = resolved.deviceId || this._registryDeviceId || null;
    if (!this._deviceId) this._lookupDeviceId();
    this._tiles = resolved.tiles;
    this._resolvedNotice = resolved.notice;
    this._updateNotice();

    if (this._deviceId && this._mineDevice !== this._deviceId) {
      this._mineDevice = this._deviceId;
      this._loadMine();
    }

    const categories = this._attr(this._found.gallery, "categories") || {};
    if (!this._picked) {
      const currentGallery = this._state(this._found.gallery);
      const opts = this._attr(this._found.gallery, "options") || [];
      this._picked = (currentGallery && currentGallery !== "unknown") ? currentGallery : (opts[0] || Object.keys(categories)[0] || "");
    }

    this._render();
  }


  async _lookupDeviceId() {
    if (this._deviceLookup || this._registryDeviceId) return;
    const conn = this._hass && this._hass.connection;
    if (!conn || typeof conn.sendMessagePromise !== "function") return;
    this._deviceLookup = true;
    try {
      const list = await conn.sendMessagePromise({ type: "config/entity_registry/list" });
      const hint = (this._config && this._config.entity) || "";
      let dev = (this._config && (this._config.device || this._config.device_id)) || null;
      const hintEntry = (list || []).find((e) => e.entity_id === hint);
      if (!dev && hintEntry && hintEntry.device_id) dev = hintEntry.device_id;
      if (!dev) {
        const ids = [];
        (list || []).forEach((e) => {
          if (e.platform === "homedics_drift" && e.device_id && !ids.includes(e.device_id)) ids.push(e.device_id);
        });
        if (ids.length === 1) dev = ids[0];
      }
      if (dev) {
        this._registryDeviceId = dev;
        this._deviceId = dev;
        this._mineDevice = dev;
        this._loadMine();
        this._lastViewHtml = null;
        this._render();
      }
    } catch (_e) {
      this._deviceLookup = false;
    }
  }

  // Play a gallery design exactly like the stock Drift card's Draw button:
  // select it on the gallery select, then homedics_drift.add_gallery_design
  // with { device_id, name, play: true }.
  _playDesign(name, opts) {
    const f = this._found || {};
    if (!name) return false;
    const now = Date.now();
    if (this._drawBusy || (this._lastDrawName === name && now - (this._lastDrawAt || 0) < 2500)) {
      return false;
    }
    const mine = opts && opts.mine;
    if (this._state(f.power) !== "on") {
      this._showToast("Turn the table on with Power first, then tap a design to draw it.");
      return false;
    }
    const markBusy = () => {
      this._drawBusy = true;
      this._lastDrawName = name;
      this._lastDrawAt = Date.now();
      setTimeout(() => { this._drawBusy = false; }, 1500);
    };
    if (mine) {
      if (!f.stored) return false;
      markBusy();
      this._call("select", "select_option", { entity_id: f.stored, option: name });
    } else {
      if (!this._deviceId) {
        this._showToast("Still finding your Drift table. Try again in a moment.");
        this._lookupDeviceId();
        return false;
      }
      markBusy();
      if (f.gallery) this._call("select", "select_option", { entity_id: f.gallery, option: name });
      this._call("homedics_drift", "add_gallery_design", { device_id: this._deviceId, name, play: true });
    }
    this._optimistic = {
      name,
      mine: !!mine,
      at: Date.now(),
      fromId: Number(this._attr(f.now, "pattern_id") || 0),
      fromName: this._state(f.now),
    };
    this._showToast("Drawing " + name + "…");
    return true;
  }

  _optimisticActive() {
    const o = this._optimistic;
    if (!o) return null;
    const f = this._found || {};
    const nowName = this._state(f.now);
    const nowId = Number(this._attr(f.now, "pattern_id") || 0);
    if (nowName === o.name || (nowId && o.fromId && nowId !== o.fromId) || Date.now() - o.at > 45000) {
      this._optimistic = null;
      return null;
    }
    return o;
  }

  async _loadMine() {
    if (!this._hass || !this._deviceId || !this._hass.callApi) return;
    const deviceId = this._deviceId;
    try {
      const data = await this._hass.callApi("GET", `homedics_drift/library/${encodeURIComponent(deviceId)}`);
      if (this._mineDevice !== deviceId) return;
      this._mine = (data && data.patterns) || [];
      if (this._tab === "gallery" && this._category === "My Patterns") this._render();
    } catch (_e) {
      this._mine = [];
    }
  }

  // Preview art for the bowl. Never places an <img> in the DOM, so a failed
  // preview (the now-playing preview returns HTTP 500 for stock numbered
  // patterns) can never show broken-image alt text. Results are cached per
  // stable key, so hass ticks never refetch or flicker.
  _artKey(id) {
    const st = id && this._hass && this._hass.states && this._hass.states[id];
    if (!st || !st.attributes || !st.attributes.entity_picture) return null;
    if (st.state === 'unavailable') return null;
    return id + '|' + st.state + '|' + st.attributes.entity_picture.split('?')[0];
  }

  _artFor(key, url) {
    if (!key || !url) return null;
    const hit = this._art[key];
    if (hit) return hit.status === 'ok' ? hit.img : null;
    const entry = { status: 'loading', img: null };
    this._art[key] = entry;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      entry.status = img.naturalWidth > 0 ? 'ok' : 'fail';
      entry.img = img;
      // Re-render so the bowl picks up the newly loaded art (the DOM skip
      // would otherwise keep the plain sand bed).
      this._lastViewHtml = null;
      if (this._hass) this._update();
    };
    img.onerror = () => {
      entry.status = 'fail';
      setTimeout(() => { if (entry.status === 'fail') delete this._art[key]; }, 60000);
    };
    img.src = url;
    return null;
  }

  _paintSandBase(ctx, size) {
    const center = size / 2;
    const radius = center - 4;
    const bg = ctx.createRadialGradient(center * 0.88, center * 0.82, radius * 0.08, center, center, radius);
    bg.addColorStop(0, '#ebd6b3');
    bg.addColorStop(0.55, '#d8b482');
    bg.addColorStop(0.88, '#be935e');
    bg.addColorStop(1, '#9f7545');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(center, center, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawArtImage(ctx, size, img) {
    const center = size / 2;
    const radius = center - 4;
    const w = img.naturalWidth || size;
    const h = img.naturalHeight || size;
    let sx = 0, sy = 0, sw = w, sh = h;
    try {
      const probe = document.createElement('canvas');
      probe.width = w; probe.height = h;
      const pc = probe.getContext('2d', { willReadFrequently: true });
      pc.drawImage(img, 0, 0);
      const corner = pc.getImageData(2, 2, 1, 1).data;
      const dark = corner[3] < 40 || (corner[0] + corner[1] + corner[2]) < 120;
      if (dark && Math.abs(w - h) < 3) {
        const row = pc.getImageData(0, Math.floor(h / 2), w, 1).data;
        const isDark = (i) => row[i * 4 + 3] < 40 || (row[i * 4] + row[i * 4 + 1] + row[i * 4 + 2]) < 120;
        let left = 0, right = w - 1;
        while (left < w && isDark(left)) left++;
        while (right > left && isDark(right)) right--;
        if (right - left > w * 0.5) {
          const d = right - left + 1;
          sx = left; sw = d;
          sy = Math.max(0, Math.floor(h / 2 - d / 2)); sh = d;
        }
      }
    } catch (_e) {
      // cover-fit fallback
    }
    ctx.save();
    ctx.beginPath();
    ctx.arc(center, center, radius, 0, Math.PI * 2);
    ctx.clip();
    const side = (radius + 1) * 2;
    ctx.drawImage(img, sx, sy, sw, sh, center - radius - 1, center - radius - 1, side, side);
    ctx.restore();
  }

  _paintSlider(canvas, pct) {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(1, Math.round(rect.width || canvas.parentElement.clientWidth || 300));
    const cssH = Math.max(1, Math.round(rect.height || 26));
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);
    const v = Math.max(0, Math.min(100, Number(pct) || 0));
    const r = 9;
    const x0 = r + 2;
    const x1 = cssW - r - 2;
    const y = cssH / 2;
    const kx = x0 + (x1 - x0) * (v / 100);
    const h = 6;
    const rr = (x, y0, w, hh, rad) => {
      ctx.beginPath();
      ctx.moveTo(x + rad, y0);
      ctx.arcTo(x + w, y0, x + w, y0 + hh, rad);
      ctx.arcTo(x + w, y0 + hh, x, y0 + hh, rad);
      ctx.arcTo(x, y0 + hh, x, y0, rad);
      ctx.arcTo(x, y0, x + w, y0, rad);
      ctx.closePath();
    };
    // unfilled track
    rr(x0, y - h / 2, x1 - x0, h, h / 2);
    ctx.fillStyle = 'rgba(226, 238, 250, 0.22)';
    ctx.fill();
    // vivid ice-cyan filled track with soft glow
    if (kx > x0 + 1) {
      ctx.save();
      ctx.shadowColor = 'rgba(92, 200, 255, 0.65)';
      ctx.shadowBlur = 9;
      const g = ctx.createLinearGradient(x0, 0, Math.max(kx, x0 + 1), 0);
      g.addColorStop(0, '#3fb4f5');
      g.addColorStop(0.6, '#5cc8ff');
      g.addColorStop(1, '#8ce0ff');
      rr(x0, y - h / 2, kx - x0, h, h / 2);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.restore();
    }
    // bright white thumb with cyan halo
    ctx.save();
    ctx.shadowColor = 'rgba(124, 210, 255, 0.85)';
    ctx.shadowBlur = 11;
    ctx.beginPath();
    ctx.arc(kx, y, r, 0, Math.PI * 2);
    ctx.fillStyle = '#f8fbff';
    ctx.fill();
    ctx.restore();
    const tg = ctx.createRadialGradient(kx - 3, y - 3.5, 1, kx, y, r);
    tg.addColorStop(0, '#ffffff');
    tg.addColorStop(0.65, '#f4f9fd');
    tg.addColorStop(1, '#d6e9f7');
    ctx.beginPath();
    ctx.arc(kx, y, r, 0, Math.PI * 2);
    ctx.fillStyle = tg;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(140, 210, 255, 0.75)';
    ctx.stroke();
  }

  _paintSliders() {
    this.shadowRoot.querySelectorAll('canvas.slider-art').forEach((c) => this._paintSlider(c, c.dataset.value));
  }


  // ---------------------------------------------------------------------------
  // Smooth bowl animation: cached polar paths, continuous displayProgress, and
  // layered offscreen canvases (sand base + faint trace + incremental groove).
  // ---------------------------------------------------------------------------

  _bowlPatternInfo() {
    const f = this._found || {};
    const opt = this._optimisticActive();
    const patternId = Number(this._attr(f.now, "pattern_id") || 0);
    const pathKnown = this._attr(f.now, "path_known") === true;
    const usePath = !opt && pathKnown && patternId > 0 && !!this._deviceId;
    const name = this._state(f.now);
    return { f, opt, patternId, usePath, name };
  }

  _ensurePath(patternId, name) {
    if (!patternId || patternId <= 0) return;
    const cache = this._pathCache;
    let hit = cache[patternId];
    if (!hit && name && this._pathByName[name] && this._pathByName[name].patternId === patternId) hit = this._pathByName[name];
    if (hit) {
      if (this._pathFor !== patternId || this._points !== hit.points) {
        this._pathFor = patternId;
        this._points = hit.points;
        this._viewRotation = hit.view;
        this._grooveDirty = true;
      }
      return;
    }
    if (this._pathFor !== patternId) {
      this._pathFor = patternId;
      this._points = null;
      this._viewRotation = 0;
      this._grooveDirty = true;
    }
    if (this._pathPending === patternId) return;
    if (this._pathFailedAt[patternId] && Date.now() - this._pathFailedAt[patternId] < 30000) return;
    this._loadPath(patternId, name);
  }

  async _loadPath(patternId, name) {
    if (!this._hass || !this._deviceId || !this._hass.callApi) return;
    this._pathPending = patternId;
    try {
      const data = await this._hass.callApi("GET", "homedics_drift/path/" + encodeURIComponent(this._deviceId));
      const pts = data && Array.isArray(data.points) && data.points.length > 1 ? data.points : null;
      const turn = Number(data && data.view_rotation);
      const view = Number.isFinite(turn) ? turn : 0;
      const respId = Number(data && data.pattern_id) || patternId;
      if (pts) {
        const entry = { points: pts, view, patternId: respId };
        this._pathCache[respId] = entry;
        this._pathCache[patternId] = entry;
        if (name) this._pathByName[name] = entry;
        delete this._pathFailedAt[patternId];
      } else {
        this._pathFailedAt[patternId] = Date.now();
      }
      if (this._pathPending === patternId) this._pathPending = null;
      // Only adopt the result if this pattern is still the one on the table.
      if (this._pathFor === patternId || this._pathFor === respId) {
        if (pts) {
          this._points = pts;
          this._viewRotation = view;
          this._grooveDirty = true;
          // Swap from the preview art to the live trace without rebuilding the
          // bezel: repaint the bowl directly.
          this._bowlArtImg = null;
          this._paintSandCanvas();
        }
      }
    } catch (_e) {
      if (this._pathPending === patternId) this._pathPending = null;
      this._pathFailedAt[patternId] = Date.now();
    }
  }

  // Called on every update (also while collapsed) so the path is cached early
  // and the progress model follows HA.
  _syncBowlModel() {
    const info = this._bowlPatternInfo();
    if (info.usePath) this._ensurePath(info.patternId, info.name);
    else if (!info.opt) {
      this._points = null;
      this._pathFor = null;
    }
    const raw = Number(this._attr(info.f.now, "progress"));
    const progress = Number.isFinite(raw) ? Math.max(0, Math.min(100, raw)) : 0;
    const playing = this._state(info.f.player) === "playing";
    this._noteProgress(info.patternId, progress, playing, info.name);
  }

  _noteProgress(patternId, progress, playing, name) {
    const now = performance.now();
    const key = String(patternId) + "|" + String(name || "");
    this._animPlaying = !!playing;
    if (this._displayProgress == null || key !== this._animKey) {
      // First paint or a different design: show the true position at once.
      this._animKey = key;
      this._displayProgress = progress;
      this._haProgress = progress;
      this._haAt = now;
      this._haChangedAt = now;
      this._rate = 0;
      this._ease = null;
      this._grooveDirty = true;
      return;
    }
    if (Math.abs(progress - this._haProgress) > 0.0001) {
      const jump = Math.abs(progress - this._displayProgress);
      const dt = (now - this._haChangedAt) / 1000;
      if (progress > this._haProgress && dt > 0.3) {
        const r = (progress - this._haProgress) / dt;
        this._rate = this._rate > 0 ? this._rate * 0.4 + r * 0.6 : r;
        this._rate = Math.max(0.02, Math.min(2.5, this._rate));
      } else if (progress < this._haProgress) {
        this._rate = 0;
      }
      if (dt > 0.3 && dt < 30) this._tickInterval = this._tickInterval ? this._tickInterval * 0.5 + dt * 0.5 : dt;
      this._haProgress = progress;
      this._haChangedAt = now;
      if (!playing || jump > 15) {
        this._displayProgress = progress;
        this._ease = null;
        this._grooveDirty = true;
      } else {
        // Glide to the new reading over ~0.8 s instead of snapping.
        this._ease = { from: this._displayProgress, to: progress, t0: now, dur: 800 };
      }
    }
    this._haAt = now;
  }

  _predictedProgress(now) {
    if (!this._animPlaying || !(this._rate > 0)) return this._haProgress;
    // Travel slightly slower than measured so the ball stays just behind the
    // real table and each new reading glides it forward, never backward.
    const ahead = this._rate * 0.9 * Math.max(0, (now - this._haChangedAt) / 1000);
    // Never run more than a little ahead of the last HA reading.
    // Allow at most ~1.15 tick intervals of travel past the last reading, so a
    // late update makes the ball coast to a gentle stop instead of running ahead.
    const lead = Math.min(2.5, Math.max(0.3, this._rate * (this._tickInterval || 3) * 0.9));
    return Math.min(100, this._haProgress + Math.min(ahead, lead));
  }

  _advanceDisplay(now) {
    const last = this._animLastT || now;
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    this._animLastT = now;
    let d = this._displayProgress == null ? (this._haProgress || 0) : this._displayProgress;
    if (this._ease) {
      const e = this._ease;
      const u = Math.min(1, (now - e.t0) / e.dur);
      const k = u * u * u * (u * (u * 6 - 15) + 10); // smootherstep
      // Target keeps creeping forward while playing so the glide lands on the
      // predicted position rather than stalling at the old reading.
      const target = Math.max(e.to, this._predictedProgress(now));
      d = e.from + (target - e.from) * k;
      if (u >= 1) this._ease = null;
    } else if (this._animPlaying) {
      const target = this._predictedProgress(now);
      if (d < target) {
        // Ease toward the moving prediction; falls back to the measured rate.
        const step = Math.max((target - d) * Math.min(1, dt * 3), Math.min(target - d, (this._rate || 0) * dt));
        d = Math.min(target, d + step);
      }
    } else if (Math.abs(d - this._haProgress) > 0.001) {
      const diff = this._haProgress - d;
      d += diff * Math.min(1, dt * 6);
      if (Math.abs(this._haProgress - d) < 0.01) d = this._haProgress;
    }
    this._displayProgress = Math.max(0, Math.min(100, d));
  }

  _animSettled(now) {
    if (this._ease) return false;
    if (this._animPlaying) return false;
    return Math.abs((this._displayProgress || 0) - (this._haProgress || 0)) < 0.01;
  }

  _kickAnim() {
    if (this._raf || !this.isConnected) return;
    if (!this.shadowRoot || !this.shadowRoot.querySelector("canvas.sand-canvas")) return;
    if (!this._points || this._bowlArtImg || !this._bowlShowPath) return;
    this._animLastT = performance.now();
    this._raf = requestAnimationFrame((t) => this._animFrame(t));
  }

  _stopAnim() {
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = 0;
  }

  _animFrame(t) {
    this._raf = 0;
    if (!this.isConnected) return;
    const canvas = this.shadowRoot && this.shadowRoot.querySelector("canvas.sand-canvas");
    if (!canvas || !this._points || this._bowlArtImg || !this._bowlShowPath) return;
    this._advanceDisplay(t);
    const mini = canvas.width <= 240;
    if (!mini || !this._miniPaintAt || t - this._miniPaintAt >= 66) {
      if (mini) this._miniPaintAt = t;
      this._paintSandCanvas(true);
    }
    if (!this._animSettled(t)) this._raf = requestAnimationFrame((tt) => this._animFrame(tt));
  }

  connectedCallback() {
    if (this._hass && this._rendered) this._kickAnim();
  }

  disconnectedCallback() {
    this._stopAnim();
  }

  _layer(name, size) {
    let c = this._layers[name];
    if (!c || c.width !== size || c.height !== size) {
      c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      this._layers[name] = c;
      if (name === "sand") this._sandSize = 0;
      this._grooveDirty = true;
      this._traceKey = null;
    }
    return c;
  }

  _sandLayer(size) {
    const c = this._layer("sand", size);
    if (this._sandSize === size) return c;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, size, size);
    this._paintSandBase(ctx, size);
    // Fine sand grain, generated once per canvas size.
    const center = size / 2;
    const radius = center - 4;
    ctx.save();
    ctx.beginPath();
    ctx.arc(center, center, radius, 0, Math.PI * 2);
    ctx.clip();
    let seed = 1337;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const n = Math.round(size * size * 0.05);
    for (let i = 0; i < n; i++) {
      const x = rnd() * size;
      const y = rnd() * size;
      const dark = rnd() > 0.5;
      ctx.fillStyle = dark ? "rgba(90, 58, 28, 0.07)" : "rgba(255, 244, 222, 0.09)";
      ctx.fillRect(x, y, 1, 1);
    }
    ctx.restore();
    this._sandSize = size;
    return c;
  }

  _plotFor(size) {
    const points = this._points;
    const key = size + "|" + this._pathFor + "|" + (this._viewRotation || 0) + "|" + (points ? points.length : 0);
    if (this._plotKey === key && this._plot) return this._plot;
    const center = size / 2;
    const radius = center - 4;
    const view = ((Number(this._viewRotation) || 0) * Math.PI) / 180;
    const plot = points.map(([theta, rho]) => [
      center + Math.cos(theta - view) * rho * (radius - 6),
      center - Math.sin(theta - view) * rho * (radius - 6),
    ]);
    // Cumulative arc length so progress maps to distance along the trace.
    const cum = new Float64Array(plot.length);
    for (let i = 1; i < plot.length; i++) {
      cum[i] = cum[i - 1] + Math.hypot(plot[i][0] - plot[i - 1][0], plot[i][1] - plot[i - 1][1]);
    }
    this._plot = { plot, cum, total: cum[plot.length - 1] || 1 };
    this._plotKey = key;
    this._traceKey = null;
    this._grooveDirty = true;
    return this._plot;
  }

  _posAt(P, index) {
    const plot = P.plot;
    const cut = Math.max(0, Math.min(plot.length - 1, Math.floor(index)));
    const next = plot[Math.min(plot.length - 1, cut + 1)];
    const curr = plot[cut];
    const part = Math.max(0, Math.min(1, index - cut));
    return { cut, x: curr[0] + (next[0] - curr[0]) * part, y: curr[1] + (next[1] - curr[1]) * part };
  }

  // Convert a 0..100 progress into a fractional point index by arc length.
  _indexForProgress(P, pct) {
    const target = (Math.max(0, Math.min(100, pct)) / 100) * P.total;
    const cum = P.cum;
    let lo = 0, hi = cum.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (cum[mid] <= target) lo = mid; else hi = mid - 1;
    }
    if (lo >= cum.length - 1) return cum.length - 1;
    const seg = cum[lo + 1] - cum[lo];
    return lo + (seg > 0 ? (target - cum[lo]) / seg : 0);
  }

  _traceLayer(size, P) {
    const c = this._layer("trace", size);
    const key = this._plotKey;
    if (this._traceKey === key) return c;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, size, size);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(110, 78, 45, 0.20)";
    ctx.lineWidth = Math.max(1, size / 257);
    ctx.beginPath();
    P.plot.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.stroke();
    this._traceKey = key;
    return c;
  }

  _strokeGroove(ctx, P, fromIdx, toIdx, size) {
    if (toIdx <= fromIdx) return;
    const a = this._posAt(P, fromIdx);
    const b = this._posAt(P, toIdx);
    const scale = size / 360;
    const build = (ox, oy) => {
      ctx.beginPath();
      ctx.moveTo(a.x + ox, a.y + oy);
      for (let i = a.cut + 1; i <= b.cut; i++) ctx.lineTo(P.plot[i][0] + ox, P.plot[i][1] + oy);
      ctx.lineTo(b.x + ox, b.y + oy);
    };
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(255, 240, 214, 0.28)";
    ctx.lineWidth = 4.0 * scale;
    build(scale, scale);
    ctx.stroke();
    ctx.strokeStyle = "#3a2615";
    ctx.lineWidth = 2.3 * scale;
    build(0, 0);
    ctx.stroke();
  }

  _grooveLayer(size, P, index) {
    const c = this._layer("groove", size);
    const key = this._plotKey;
    if (this._grooveDirty || this._grooveKey !== key || this._grooveIndex == null || index < this._grooveIndex - 0.0001) {
      const ctx = c.getContext("2d");
      ctx.clearRect(0, 0, size, size);
      this._strokeGroove(ctx, P, 0, index, size);
      this._grooveKey = key;
      this._grooveDirty = false;
    } else if (index > this._grooveIndex) {
      this._strokeGroove(c.getContext("2d"), P, this._grooveIndex, index, size);
    }
    this._grooveIndex = index;
    return c;
  }

  _drawBall(ctx, x, y, size) {
    const s = size / 360;
    const r = 7.5 * s;
    ctx.save();
    ctx.fillStyle = "rgba(40, 24, 10, 0.35)";
    ctx.beginPath();
    ctx.ellipse(x + 1.6 * s, y + 2.2 * s, r * 1.05, r * 0.9, 0, 0, Math.PI * 2);
    ctx.fill();
    const g = ctx.createRadialGradient(x - 2.5 * s, y - 2.5 * s, 1 * s, x, y, r);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.55, "#c9d4de");
    g.addColorStop(1, "#3b4652");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(20, 14, 10, 0.7)";
    ctx.lineWidth = Math.max(0.8, 1.2 * s);
    ctx.stroke();
    ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    ctx.beginPath();
    ctx.arc(x - 2.6 * s, y - 2.8 * s, 1.5 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _paintSandCanvas(fromAnim) {
    const canvas = this.shadowRoot && this.shadowRoot.querySelector('canvas.sand-canvas');
    if (!canvas) { this._stopAnim(); return; }
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    const center = size / 2;
    const radius = center - 4;
    const sand = this._sandLayer(size);
    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(sand, 0, 0);

    // Preview art (path still loading, or a design without a known path).
    if (this._bowlArtImg) {
      this._drawArtImage(ctx, size, this._bowlArtImg);
      this._stopAnim();
      return;
    }

    const points = this._bowlShowPath ? this._points : null;
    if (!points || points.length < 2) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(center, center, radius - 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.strokeStyle = 'rgba(68, 44, 22, 0.22)';
      ctx.lineWidth = 1.6;
      for (let r = 16; r < radius; r += 11) {
        ctx.beginPath();
        ctx.arc(center, center, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      this._stopAnim();
      return;
    }

    const P = this._plotFor(size);
    ctx.drawImage(this._traceLayer(size, P), 0, 0);
    const pct = this._displayProgress == null ? (Number(this._shownProgress) || 0) : this._displayProgress;
    // Same mapping as the stock card: progress is a fraction of the point list.
    const index = Math.max(0, Math.min(P.plot.length - 1, (Math.max(0, Math.min(100, pct)) / 100) * (P.plot.length - 1)));
    ctx.drawImage(this._grooveLayer(size, P, index), 0, 0);
    const b = this._posAt(P, index);
    this._drawBall(ctx, b.x, b.y, size);
    if (!fromAnim) this._kickAnim();
  }

  _getStatusInfo() {
    const connected = this._state(this._found.connected);
    const powerOn = this._state(this._found.power) === "on";
    const playerState = this._state(this._found.player);
    if (connected === "off") return { label: "Disconnected", cls: "offline" };
    if (playerState === "playing") return { label: "Drawing", cls: "" };
    if (playerState === "paused") return { label: "Paused", cls: "paused" };
    if (powerOn || playerState === "idle" || playerState === "on") return { label: "Ready", cls: "" };
    return { label: "Standby", cls: "standby" };
  }

  _getLedRgb() {
    const rgb = this._attr(this._found.light, "rgb_color");
    if (Array.isArray(rgb) && rgb.length === 3) return rgb.map((n) => Math.round(Number(n) || 0)).join(",");
    return "120,196,255";
  }

  _renderTabsHtml(activeTab) {
    const items = [
      ["player", "Player"],
      ["gallery", "Gallery"],
      ["weather", "Weather"],
      ["photo", "Photo"],
    ];
    return `<div class="tabs">${items
      .map(([id, lbl]) => `<button type="button" class="tab ${activeTab === id ? "on" : ""}" data-tab="${id}">${lbl}</button>`)
      .join("")}</div>`;
  }

  _setViewHtml(html) {
    // Rebuilding the DOM on every hass tick restarts image loads and makes
    // controls flicker. Only touch the DOM when the markup actually changed.
    if (this._lastViewHtml === html && this._viewRoot.childNodes.length) {
      this._renderSkipped = true;
      return;
    }
    this._lastViewHtml = html;
    this._viewRoot.innerHTML = html;
  }

  _render() {
    if (!this._viewRoot) return;
    if (this._found) this._syncBowlModel();
    this._renderSkipped = false;
    if (this._config && this._config.force_full === true && this._size !== "full") this._size = "full";
    this._expanded = this._size === "full";
    if (this._size === "mini" || !this._size) {
      this._renderCollapsed();
      return;
    }
    if (this._size === "medium") {
      this._renderMedium();
      return;
    }
    // Preserve focus if typing in search or text inputs
    const activeEl = this.shadowRoot.activeElement;
    const focusKey = activeEl && activeEl.dataset && activeEl.dataset.focusKey;
    const selStart = activeEl && typeof activeEl.selectionStart === "number" ? activeEl.selectionStart : null;

    if (this._tab === "player") {
      this._renderPlayer();
    } else if (this._tab === "gallery") {
      this._renderGallery();
    } else if (this._tab === "weather") {
      this._renderWeather();
    } else {
      this._renderPhoto();
    }

    if (focusKey) {
      const target = this.shadowRoot.querySelector(`[data-focus-key="${focusKey}"]`);
      if (target) {
        target.focus();
        if (selStart != null && typeof target.setSelectionRange === "function") {
          target.setSelectionRange(selStart, selStart);
        }
      }
    }
  }

  _renderPlayer() {
    const f = this._found || {};
    const status = this._getStatusInfo();
    const powerOn = this._state(f.power) === "on" || this._state(f.player) === "playing" || this._state(f.player) === "paused";
    const playing = this._state(f.player) === "playing";
    const stopAfterOn = this._state(f.stopAfter) === "on";
    const lightOn = this._state(f.light) === "on";
    const ledRgb = this._getLedRgb();

    const categories = this._attr(f.gallery, "categories") || {};
    const tileMap = this._tileImageMap(this._tiles, categories);
    const allDesignNames = Object.keys(categories);

    // Current pattern title & category
    const opt = this._optimisticActive();
    const rawNow = opt ? opt.name : this._state(f.now);
    const nowTitle = (rawNow && rawNow !== "unknown" && rawNow !== "unavailable" && rawNow !== "idle")
      ? rawNow
      : (this._picked || "Sand Table");
    const catName = categories[nowTitle] || (/^Pattern \d+$/i.test(nowTitle) ? "Table Pattern" : (playing ? "Active" : "Sand Table"));
    const eyebrowText = playing
      ? `NOW DRAWING · ${catName.toUpperCase()}`
      : (status.label === "Paused" ? `PAUSED · ${catName.toUpperCase()}` : `READY · ${catName.toUpperCase()}`);

    const rawProg = Number(this._attr(f.now, "progress"));
    const progress = Number.isFinite(rawProg) ? Math.max(0, Math.min(100, Math.round(rawProg))) : 0;
    this._shownProgress = progress;
    const etaAttr = this._attr(f.now, "remaining") || this._attr(f.now, "eta");
    let subHtml = "";
    if (playing || progress > 0) {
      subHtml = `<b>${progress}%</b> Complete${etaAttr ? ` · ${escapeHtml(etaAttr)}` : ""}`;
    } else if (!powerOn) {
      subHtml = `Table Standby · Tap <b>Power On</b> To Draw`;
    } else {
      subHtml = `Ready · Pick Any Design Below`;
    }

    // Bowl artwork: live canvas path if known, else entity_picture preview, else picked gallery tile image, else procedural canvas
    const patternId = Number(this._attr(f.now, "pattern_id") || 0);
    const pathKnown = this._attr(f.now, "path_known") === true;
    const usePath = !opt && pathKnown && patternId > 0 && this._deviceId;
    // Path loading and caching happen in _syncBowlModel (also while collapsed).
    if (usePath) this._ensurePath(patternId, this._state(f.now));
    let artImg = null;
    if (!usePath || !this._points) {
      const pk = opt ? null : this._artKey(f.preview);
      if (pk) artImg = this._artFor(pk, this._attr(f.preview, "entity_picture"));
      if (!artImg && tileMap[nowTitle]) {
        artImg = this._artFor("tile|" + nowTitle + "|" + tileMap[nowTitle].split("?")[0], tileMap[nowTitle]);
      }
    }
    if (usePath && this._points) artImg = null;
    this._bowlArtImg = artImg;
    this._bowlShowPath = !!(usePath && this._points);

    // Brightness & Speed values
    const rawBright = this._attr(f.light, "brightness");
    const brightPct = this._dragField === "bright"
      ? this._dragVal
      : (rawBright != null ? Math.round((Number(rawBright) / 255) * 100) : (lightOn ? 78 : 0));
    const rawSpeed = Number(this._state(f.speed));
    const speedPct = this._dragField === "speed"
      ? this._dragVal
      : (Number.isFinite(rawSpeed) ? Math.round(rawSpeed) : 50);

    // "From Your Library" 4-up strip (prioritize Showcase & Tessellations & Mazes)
    const featuredNames = [];
    const preferredOrder = ["Penrose Star Tiling", "Flower of Life", "Layered Mandala", "Cretan Labyrinth"];
    preferredOrder.forEach((n) => {
      if (categories[n] && !featuredNames.includes(n)) featuredNames.push(n);
    });
    allDesignNames.forEach((n) => {
      if (featuredNames.length < 4 && !featuredNames.includes(n)) featuredNames.push(n);
    });

    const totalDesigns = allDesignNames.length;
    const cleanUnavailable = !f.clean || this._state(f.clean) === "unavailable";

    this._setViewHtml(`
      <div class="top">
        <div>
          <div class="eyebrow">HOMEDICS DRIFT</div>
          <h2>${escapeHtml(this._heading())}</h2>
        </div>
        <div class="header-right"><div class="status-wrap">
          <span class="status-dot ${status.cls}"></span>
          <span>${escapeHtml(status.label)}</span>
        </div>${this._sizeBtnsHtml("full")}
        </div>
      </div>

      <div class="stage">
        <div class="bowl ${lightOn ? "" : "light-off"}" style="--led:${ledRgb}">
          <div class="halo"></div>
          <div class="cast"></div>
          <div class="body"></div>
          <div class="led"></div>
          <div class="well"></div>
          <canvas class="sand-canvas" width="360" height="360"></canvas>
          <div class="sandshade"></div>
          <div class="glass"></div>
        </div>
      </div>

      <div class="meta">
        <div class="eyebrow">${escapeHtml(eyebrowText)}</div>
        <h3>${escapeHtml(nowTitle)}</h3>
        <div class="sub">${subHtml}</div>
      </div>

      <div class="trans">
        <button type="button" class="tb" data-act="prev" ${!f.player ? "disabled" : ""}>
          ${ICONS.prev}
          <span>Prev</span>
        </button>
        <button type="button" class="tb main" data-act="${playing ? "pause" : "play"}" ${!f.player ? "disabled" : ""}>
          <div class="ring">${playing ? ICONS.pause : ICONS.play}</div>
          <span>${playing ? "Pause" : "Play"}</span>
        </button>
        <button type="button" class="tb" data-act="next" ${!f.player ? "disabled" : ""}>
          ${ICONS.next}
          <span>Next</span>
        </button>
        <button type="button" class="tb ${powerOn ? "on" : ""}" data-act="power" ${!f.power ? "disabled" : ""}>
          ${ICONS.power}
          <span>${powerOn ? "Power On" : "Power Off"}</span>
        </button>
        <button type="button" class="tb ${stopAfterOn ? "cyan-on" : ""}" data-act="stop-after" ${!f.stopAfter ? "disabled" : ""}>
          ${ICONS.stopAfter}
          <span>Stop After</span>
        </button>
      </div>

      <div class="panel">
        <div class="sl ${!f.light ? "disabled" : ""}">
          <div class="hd">
            <button type="button" class="n" data-act="toggle-light" title="Toggle Rim Light">
              ${ICONS.sun}
              <span>Brightness</span>
            </button>
            <div class="v"><span class="bright-val">${brightPct}</span><small>%</small></div>
          </div>
          <div class="slider-wrap">
            <canvas class="slider-art bright-art" data-value="${brightPct}" aria-hidden="true"></canvas>
            <input type="range" class="slider-input" style="--fill:${brightPct}%" data-slider="bright" min="0" max="100" value="${brightPct}" ${!f.light ? "disabled" : ""} aria-label="Brightness">
          </div>
        </div>
        <div class="sl ${!f.speed ? "disabled" : ""}">
          <div class="hd">
            <div class="n">${ICONS.speed}<span>Speed</span></div>
            <div class="v"><span class="speed-val">${speedPct}</span><small>%</small></div>
          </div>
          <div class="slider-wrap">
            <canvas class="slider-art speed-art" data-value="${speedPct}" aria-hidden="true"></canvas>
            <input type="range" class="slider-input" style="--fill:${speedPct}%" data-slider="speed" min="0" max="100" value="${speedPct}" ${!f.speed ? "disabled" : ""} aria-label="Speed">
          </div>
        </div>
      </div>

      ${this._renderTabsHtml("player")}

      <div class="quick">
        <button type="button" class="q ${this._drawer === "color" ? "active" : ""}" data-drawer="color">
          ${ICONS.palette}
          <span>Light Color</span>
        </button>
        <button type="button" class="q ${this._drawer === "create" ? "active" : ""}" data-drawer="create">
          ${ICONS.sparkle}
          <span>Create</span>
        </button>
        <button type="button" class="q" data-act="clean" ${cleanUnavailable ? "disabled" : ""}>
          ${ICONS.broom}
          <span>Clean Sand</span>
        </button>
        <button type="button" class="q ${this._drawer === "more" ? "active" : ""}" data-drawer="more">
          ${ICONS.dots}
          <span>More</span>
        </button>
      </div>

      ${this._drawer ? this._renderDrawerHtml() : ""}

      <div class="upnext">
        <div class="hd">
          <span class="n">FROM YOUR LIBRARY · ${totalDesigns}</span>
          <button type="button" class="c" data-tab="gallery">See All ${ICONS.chev}</button>
        </div>
        <div class="row">
          ${featuredNames
            .map((name) => {
              const pic = tileMap[name];
              const isNow = name === nowTitle;
              return `
                <button type="button" class="th ${isNow ? "now" : ""}" data-quick-pick="${escapeHtml(name)}">
                  <div class="tw">
                    ${pic ? `<img src="${escapeHtml(pic)}" alt="${escapeHtml(name)}" loading="lazy" onerror="this.style.visibility='hidden'">` : `<div class="th-fallback"></div>`}
                    ${isNow ? '<div class="ring"></div>' : ""}
                  </div>
                  <div class="tl">${escapeHtml(name)}</div>
                </button>
              `;
            })
            .join("")}
        </div>
      </div>
    `);

    this._paintSandCanvas();
    this._paintSliders();
    requestAnimationFrame(() => this._paintSliders());
    if (!this._renderSkipped) {
      this._bindPlayerEvents();
    }
  }

  _renderDrawerHtml() {
    const f = this._found || {};
    if (this._drawer === "color") {
      const curRgb = this._attr(f.light, "rgb_color");
      const curKey = Array.isArray(curRgb) ? curRgb.join(",") : "";
      const lightOn = this._state(f.light) === "on";
      return `
        <div class="drawer">
          <div class="drawer-hd">
            <span class="title">Rim Light Color</span>
            <button type="button" class="text-btn" data-act="more-colors" ${!f.light ? "disabled" : ""}>More Colors</button>
          </div>
          <div class="swatches">
            ${SWATCHES.map(([name, rgb]) => {
              const key = rgb.join(",");
              const hex = `rgb(${key})`;
              return `
                <button type="button" class="sw-item ${curKey === key ? "on" : ""}" data-rgb="${key}">
                  <div class="sw-dot" style="background:radial-gradient(circle at 38% 32%, rgba(255,255,255,.78), ${hex} 42%, color-mix(in srgb, ${hex} 65%, #000) 100%)"></div>
                  <span class="sw-lbl">${escapeHtml(name)}</span>
                </button>
              `;
            }).join("")}
          </div>
          <div class="btn-row">
            <button type="button" class="studio-btn subtle" data-act="toggle-light" ${!f.light ? "disabled" : ""}>
              ${lightOn ? "Turn Light Off" : "Turn Light On"}
            </button>
          </div>
        </div>
      `;
    }

    if (this._drawer === "create") {
      const aiStatus = this._state(f.ai) || "";
      const aiDetail = this._attr(f.ai, "detail") || this._attr(f.ai, "error") || "";
      const aiProg = Number(this._attr(f.ai, "progress"));
      const barW = Number.isFinite(aiProg) ? Math.max(0, Math.min(100, aiProg)) : (aiStatus === "stored" ? 100 : 0);
      const statusText = [aiStatus, aiDetail].filter((x) => x && x !== "unknown").join(" · ");
      const promptVal = this._aiPrompt || (this._state(f.prompt) && this._state(f.prompt) !== "unknown" ? this._state(f.prompt) : "");
      return `
        <div class="drawer">
          <div class="drawer-hd">
            <span class="title">Create &amp; Import</span>
            <button type="button" class="text-btn" data-drawer="close">Close</button>
          </div>
          <div class="field-group">
            <label class="field-label">AI Prompt</label>
            <textarea class="studio-textarea" data-focus-key="ai-prompt" data-field="aiPrompt" placeholder="A twelve pointed star">${escapeHtml(promptVal)}</textarea>
          </div>
          <div class="btn-row">
            <button type="button" class="studio-btn" data-act="ai-draw" ${!this._deviceId ? "disabled" : ""}>Draw With AI</button>
          </div>
          ${barW > 0 || statusText ? `
            <div class="progress-bar"><span style="width:${barW}%"></span></div>
            <div class="helper-note">${escapeHtml(statusText)}</div>
          ` : ""}
          <div class="field-group" style="margin-top:14px">
            <label class="field-label">Import Pattern Link</label>
            <input type="url" class="studio-input" data-focus-key="import-url" data-field="importUrl" value="${escapeHtml(this._importUrl)}" placeholder="https://… .thr or .gcode">
          </div>
          <div class="btn-row">
            <button type="button" class="studio-btn subtle" data-act="import-url" ${!this._deviceId ? "disabled" : ""}>Import Link</button>
          </div>
          ${this._importStatus ? `<div class="helper-note">${escapeHtml(this._importStatus)}</div>` : ""}
        </div>
      `;
    }

    // "more" drawer: Table selects (Pattern, Playlist, Favorites, Folder Pattern) + Storage + Random + Reconnect
    const selects = [
      ["stored", "Table Pattern", "Play"],
      ["playlist", "Playlist", "Play"],
      ["favorites", "Favorites", "Play"],
      ["inbox", "Folder Pattern", "Upload"],
    ];
    const used = Number(this._state(f.slots));
    const cap = Number(this._attr(f.slots, "cap")) || 700;
    const safeUsed = Number.isFinite(used) ? used : 0;
    const slotPct = Math.max(0, Math.min(100, (safeUsed / cap) * 100));

    return `
      <div class="drawer">
        <div class="drawer-hd">
          <span class="title">Table &amp; Storage</span>
          <button type="button" class="text-btn" data-drawer="close">Close</button>
        </div>
        ${selects
          .map(([role, label, btnLabel]) => {
            const id = f[role];
            if (!id) return "";
            const opts = Array.isArray(this._attr(id, "options")) ? this._attr(id, "options") : [];
            const cur = this._state(id);
            return `
              <div class="field-group">
                <label class="field-label">${label}</label>
                <div class="choice-row">
                  <select class="studio-select" data-select-role="${role}">
                    ${opts.length
                      ? opts.map((o) => `<option value="${escapeHtml(o)}" ${o === cur ? "selected" : ""}>${escapeHtml(o)}</option>`).join("")
                      : '<option value="">None Available</option>'}
                  </select>
                  <button type="button" class="studio-btn subtle" data-select-go="${role}" ${!opts.length ? "disabled" : ""}>${btnLabel}</button>
                </div>
              </div>
            `;
          })
          .join("")}
        <div class="btn-row" style="margin-top:6px">
          ${f.random ? `<button type="button" class="studio-btn subtle" data-act="random">Random Design</button>` : ""}
          ${f.reconnect ? `<button type="button" class="studio-btn subtle" data-act="reconnect">Reconnect Table</button>` : ""}
        </div>
        ${f.slots ? `
          <div style="margin-top:14px">
            <div class="drawer-hd" style="margin-bottom:4px">
              <span class="title">Pattern Slots</span>
              <span style="font-size:12px;color:#cfe6f7">${safeUsed} / ${cap}</span>
            </div>
            <div class="progress-bar"><span style="width:${slotPct}%"></span></div>
          </div>
        ` : ""}
      </div>
    `;
  }

  _renderGallery() {
    const f = this._found || {};
    const categories = this._attr(f.gallery, "categories") || {};
    const rawOrder = this._attr(f.gallery, "category_order") || [];
    const catTabs = this._orderedCategories(rawOrder, categories);
    if (!catTabs.includes(this._category)) this._category = "All";

    const tileMap = this._tileImageMap(this._tiles, categories);
    const favs = (f.favorites && this._attr(f.favorites, "options")) || [];
    const q = this._search.trim().toLowerCase();

    let items = [];
    if (this._category === "My Patterns") {
      items = (this._mine || [])
        .filter((it) => !q || String(it.name || "").toLowerCase().includes(q))
        .map((it) => ({ name: it.name, pic: it.preview || "" }));
    } else {
      items = Object.keys(categories)
        .filter((name) => {
          const catOk = this._category === "All" || categories[name] === this._category;
          const qOk = !q || name.toLowerCase().includes(q) || String(categories[name] || "").toLowerCase().includes(q);
          return catOk && qOk;
        })
        .map((name) => ({ name, pic: tileMap[name] || "" }));
    }

    const totalCount = Object.keys(categories).length;
    const secLabel = this._category === "All" ? "ALL DESIGNS" : this._category.toUpperCase();
    const isMine = this._category === "My Patterns";
    const isLoved = !isMine && this._picked && favs.includes(this._picked);

    this._setViewHtml(`
      <div class="top">
        <div>
          <div class="eyebrow">MODDED PATTERN LIBRARY</div>
          <h2>Gallery</h2>
        </div>
        <div class="header-right"><div class="header-count"><b>${totalCount}</b> Designs</div>${this._sizeBtnsHtml("full")}</div>
      </div>

      ${this._renderTabsHtml("gallery")}

      <div class="search">
        ${ICONS.search}
        <input type="search" data-focus-key="gallery-search" value="${escapeHtml(this._search)}" placeholder="Search Designs" aria-label="Search Designs">
      </div>

      <div class="cats">
        ${catTabs
          .map((cat) => `<button type="button" class="cat ${cat === this._category ? "on" : ""}" data-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`)
          .join("")}
      </div>

      <div class="sec">
        <span class="n">${escapeHtml(secLabel)} · ${items.length}</span>
        <span class="c">Tap To Draw</span>
      </div>

      <div class="grid">
        ${items.length
          ? items
              .map(({ name, pic }) => {
                const isPicked = name === this._picked;
                return `
                  <button type="button" class="th ${isPicked ? "now" : ""}" data-pick="${escapeHtml(name)}">
                    <div class="tw">
                      ${pic ? `<img src="${escapeHtml(pic)}" alt="${escapeHtml(name)}" loading="lazy" onerror="this.style.visibility='hidden'">` : `<div class="th-fallback"></div>`}
                      ${isPicked ? '<div class="ring"></div>' : ""}
                    </div>
                    <div class="tl">${escapeHtml(name)}</div>
                  </button>
                `;
              })
              .join("")
          : `<div class="empty-state">${isMine ? "No saved custom patterns yet." : "No designs match your search."}</div>`}
      </div>

      ${this._picked ? `
        <div class="gallery-bar">
          <div class="picked-info">
            <div class="picked-lbl">Selected Design</div>
            <div class="picked-name">${escapeHtml(this._picked)}</div>
          </div>
          ${!isMine ? `
            <button type="button" class="icon-action ${isLoved ? "loved" : ""}" data-act="favorite" aria-label="Favorite" title="${isLoved ? "Remove Favorite" : "Add Favorite"}">
              ${ICONS.heart}
            </button>
          ` : ""}
          <button type="button" class="draw-pill" data-act="draw-picked">Draw Now</button>
        </div>
      ` : ""}
    `);

    if (!this._renderSkipped) this._bindGalleryEvents();
  }

  _renderWeather() {
    const f = this._found || {};
    const autoOn = this._state(f.autoWeather) === "on";
    const lastDrawn = this._state(f.drawWeather);
    const hasLast = lastDrawn && lastDrawn !== "unknown" && lastDrawn !== "unavailable";

    this._setViewHtml(`
      <div class="top">
        <div>
          <div class="eyebrow">WEATHER ON SAND</div>
          <h2>Weather</h2>
        </div>
        <div class="header-right"><div class="status-wrap">${ICONS.cloud}</div>${this._sizeBtnsHtml("full")}
        </div>
      </div>

      ${this._renderTabsHtml("weather")}

      <div class="subview-body">
        <div class="toggle-row">
          <div>
            <div class="t-title">Auto Weather</div>
            <div class="t-sub">Automatically draw local weather updates on your table</div>
          </div>
          <button type="button" class="switch-btn ${autoOn ? "on" : ""}" data-act="toggle-auto-weather" ${!f.autoWeather ? "disabled" : ""} aria-label="Auto Weather"></button>
        </div>

        <div class="drawer" style="margin:0">
          <div class="drawer-hd">
            <span class="title">Current Forecast</span>
          </div>
          <div class="btn-row">
            <button type="button" class="studio-btn" data-act="draw-current-weather" ${!f.drawWeather ? "disabled" : ""}>Draw Current Weather</button>
          </div>
          ${hasLast ? `<div class="helper-note">Last drawn: ${escapeHtml(new Date(lastDrawn).toLocaleString())}</div>` : ""}
        </div>

        <div class="drawer" style="margin:0">
          <div class="drawer-hd">
            <span class="title">Custom Weather Scene</span>
          </div>
          <div class="field-group">
            <label class="field-label">Condition</label>
            <select class="studio-select" data-field="weatherCond">
              ${WEATHER_CONDITIONS.map(([val, lbl]) => `<option value="${val}" ${val === this._weatherCond ? "selected" : ""}>${lbl}</option>`).join("")}
            </select>
          </div>
          <div class="field-group">
            <label class="field-label">Temperature (°F)</label>
            <input type="number" class="studio-input" data-focus-key="weather-temp" data-field="weatherTemp" value="${escapeHtml(this._weatherTemp)}" min="-99" max="199">
          </div>
          <div class="btn-row">
            <button type="button" class="studio-btn" data-act="draw-custom-weather" ${!this._deviceId ? "disabled" : ""}>Draw Custom Weather</button>
          </div>
        </div>
      </div>
    `);

    if (!this._renderSkipped) {
    this._bindCommonNav();
    const root = this._viewRoot;
    root.querySelector('[data-act="toggle-auto-weather"]')?.addEventListener("click", () => {
      if (!f.autoWeather) return;
      this._call("switch", autoOn ? "turn_off" : "turn_on", { entity_id: f.autoWeather });
    });
    root.querySelector('[data-act="draw-current-weather"]')?.addEventListener("click", () => {
      if (!f.drawWeather) return;
      this._call("button", "press", { entity_id: f.drawWeather });
      this._showToast("Sending current weather to Drift table…");
    });
    root.querySelector('[data-field="weatherCond"]')?.addEventListener("change", (e) => {
      this._weatherCond = e.target.value;
    });
    root.querySelector('[data-field="weatherTemp"]')?.addEventListener("input", (e) => {
      this._weatherTemp = e.target.value;
    });
    root.querySelector('[data-act="draw-custom-weather"]')?.addEventListener("click", () => {
      if (!this._deviceId) return;
      const temp = Number(this._weatherTemp);
      const data = { device_id: this._deviceId, condition: this._weatherCond, play: true };
      if (Number.isFinite(temp)) data.temperature = temp;
      this._call("homedics_drift", "draw_weather", data);
      this._showToast(`Drawing ${this._weatherCond} weather scene…`);
    });
    }
  }

  _renderPhoto() {
    const f = this._found || {};
    const photoState = this._state(f.photoPreview);
    const photoPic = photoState && photoState !== "unavailable" ? this._attr(f.photoPreview, "entity_picture") : "";
    const ledRgb = this._getLedRgb();

    this._setViewHtml(`
      <div class="top">
        <div>
          <div class="eyebrow">PHOTO TO SAND</div>
          <h2>Photo</h2>
        </div>
        <div class="header-right"><div class="status-wrap">${ICONS.photo}</div>${this._sizeBtnsHtml("full")}
        </div>
      </div>

      ${this._renderTabsHtml("photo")}

      <div class="subview-body">
        ${photoPic ? `
          <div class="photo-bowl-wrap">
            <div class="bowl" style="--led:${ledRgb}">
              <div class="halo"></div>
              <div class="cast"></div>
              <div class="body"></div>
              <div class="led"></div>
              <div class="well"></div>
              <img class="art" src="${escapeHtml(photoPic)}" alt="" onerror="this.style.visibility='hidden'">
              <div class="sandshade"></div>
              <div class="glass"></div>
            </div>
          </div>
        ` : ""}

        <div class="drawer" style="margin:0">
          <div class="drawer-hd">
            <span class="title">Convert Image Or Prompt</span>
          </div>
          <div class="field-group">
            <label class="field-label">Image Path Or URL</label>
            <input type="text" class="studio-input" data-focus-key="photo-path" data-field="photoPath" value="${escapeHtml(this._photoPath)}" placeholder="/config/www/photo.png or https://…">
          </div>
          <div class="field-group">
            <label class="field-label">Or Describe Subject</label>
            <textarea class="studio-textarea" data-focus-key="photo-prompt" data-field="photoPrompt" placeholder="A sitting cat silhouette">${escapeHtml(this._photoPrompt)}</textarea>
          </div>
          <div class="field-group">
            <label class="field-label">Pattern Name</label>
            <input type="text" class="studio-input" data-focus-key="photo-name" data-field="photoName" value="${escapeHtml(this._photoName)}" placeholder="Optional name">
          </div>
          <div class="field-group">
            <label class="field-label">Rotate (${this._photoRotate}°)</label>
            <input type="range" style="width:100%;accent-color:#5dade2" data-field="photoRotate" min="-180" max="180" step="5" value="${this._photoRotate}">
          </div>
          <div class="btn-row">
            <button type="button" class="studio-btn subtle" data-act="photo-preview" ${!this._deviceId ? "disabled" : ""}>Preview Sand</button>
            <button type="button" class="studio-btn" data-act="photo-draw" ${!this._deviceId ? "disabled" : ""}>Draw On Table</button>
          </div>
        </div>
      </div>
    `);

    if (!this._renderSkipped) {
    this._bindCommonNav();
    const root = this._viewRoot;
    ["photoPath", "photoPrompt", "photoName"].forEach((k) => {
      root.querySelector(`[data-field="${k}"]`)?.addEventListener("input", (e) => {
        this["_" + k] = e.target.value;
      });
    });
    root.querySelector('[data-field="photoRotate"]')?.addEventListener("input", (e) => {
      this._photoRotate = Number(e.target.value);
      const lbl = e.target.previousElementSibling;
      if (lbl) lbl.textContent = `Rotate (${this._photoRotate}°)`;
    });

    const sendPhoto = (confirmDraw) => {
      if (!this._deviceId) return;
      const data = {
        device_id: this._deviceId,
        rotate: this._photoRotate,
        preview: !confirmDraw,
        confirm: confirmDraw,
        play: confirmDraw,
      };
      if (this._photoPath.trim()) data.image = this._photoPath.trim();
      if (this._photoPrompt.trim()) data.prompt = this._photoPrompt.trim();
      if (this._photoName.trim()) data.name = this._photoName.trim();
      if (!data.image && !data.prompt) {
        this._showToast("Enter an image path/URL or describe a subject first.");
        return;
      }
      this._call("homedics_drift", "draw_photo", data);
      this._showToast(confirmDraw ? "Sending photo pattern to table…" : "Generating sand preview…");
    };

    root.querySelector('[data-act="photo-preview"]')?.addEventListener("click", () => sendPhoto(false));
    root.querySelector('[data-act="photo-draw"]')?.addEventListener("click", () => sendPhoto(true));
    }
  }


  _bowlArtState() {
    const f = this._found || {};
    const categories = this._attr(f.gallery, "categories") || {};
    const tileMap = this._tileImageMap(this._tiles, categories);
    const opt = this._optimisticActive();
    const rawNow = opt ? opt.name : this._state(f.now);
    const nowTitle = (rawNow && rawNow !== "unknown" && rawNow !== "unavailable" && rawNow !== "idle")
      ? rawNow
      : (this._picked || "Sand Table");
    const patternId = Number(this._attr(f.now, "pattern_id") || 0);
    const pathKnown = this._attr(f.now, "path_known") === true;
    const usePath = !opt && pathKnown && patternId > 0 && this._deviceId;
    // Path loading and caching happen in _syncBowlModel (also while collapsed).
    if (usePath) this._ensurePath(patternId, this._state(f.now));
    let artImg = null;
    if (!usePath || !this._points) {
      const pk = opt ? null : this._artKey(f.preview);
      if (pk) artImg = this._artFor(pk, this._attr(f.preview, "entity_picture"));
      if (!artImg && tileMap[nowTitle]) {
        artImg = this._artFor("tile|" + nowTitle + "|" + tileMap[nowTitle].split("?")[0], tileMap[nowTitle]);
      }
    }
    if (usePath && this._points) artImg = null;
    this._bowlArtImg = artImg;
    this._bowlShowPath = !!(usePath && this._points);
    const rawProg = Number(this._attr(f.now, "progress"));
    this._shownProgress = Number.isFinite(rawProg) ? Math.max(0, Math.min(100, Math.round(rawProg))) : 0;
    return { nowTitle, categories, tileMap, opt };
  }

  _sizeBtnsHtml(mode) {
    if (this._config && this._config.force_full === true) return "";
    const chevDown = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
    const chevUp = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 15 6-6 6 6"/></svg>';
    const expand = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6"/><path d="M20 4l-6.5 6.5"/><path d="M10 20H4v-6"/><path d="M4 20l6.5-6.5"/></svg>';
    // Compact-size toggle: two stacked panels, the filled one shows Mini or Medium.
    const toMedium = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="4" y="4.5" width="16" height="5" rx="1.6" fill="currentColor" stroke="none"/><rect x="4" y="12" width="16" height="7.5" rx="1.8"/></svg>';
    const toMini = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="4" y="4.5" width="16" height="5" rx="1.6"/><rect x="4" y="12" width="16" height="7.5" rx="1.8" fill="currentColor" stroke="none"/></svg>';
    const btn = (attr, label, icon, cls) => '<button type="button" class="size-btn ' + cls + '" ' + attr + ' aria-label="' + label + '" title="' + label + '">' + icon + "</button>";
    if (mode === "mini") {
      return '<div class="size-btns stack">' + btn('data-size-toggle="medium"', "Medium View", toMedium, "expand-btn") + btn('data-size="full"', "Full View", chevDown, "expand-btn") + "</div>";
    }
    if (mode === "medium") {
      return '<div class="size-btns row">' + btn('data-size-toggle="mini"', "Mini View", toMini, "collapse-btn") + btn('data-size="full"', "Full View", expand, "expand-btn") + "</div>";
    }
    return '<div class="size-btns row">' + btn('data-size-collapse="1"', "Collapse", chevUp, "collapse-btn") + "</div>";
  }

  _renderMedium() {
    const f = this._found || {};
    const { nowTitle } = this._bowlArtState();
    const status = this._getStatusInfo();
    const playing = this._state(f.player) === "playing";
    const powerOn = this._state(f.power) === "on" || playing || this._state(f.player) === "paused";
    const lightOn = this._state(f.light) === "on";
    const ledRgb = this._getLedRgb();
    let statusText = status.label;
    if (status.label === "Drawing" || status.label === "Paused") statusText = status.label + " \u00b7 " + this._shownProgress + "%";

    const rawBright = this._attr(f.light, "brightness");
    const lightIsOn = this._state(f.light) === "on";
    const brightPct = this._dragField === "bright"
      ? this._dragVal
      : (lightIsOn ? (rawBright != null ? Math.round((Number(rawBright) / 255) * 100) : 100) : 0);
    const rawSpeed = Number(this._state(f.speed));
    const speedPct = this._dragField === "speed"
      ? this._dragVal
      : (Number.isFinite(rawSpeed) ? Math.round(rawSpeed) : 0);

    this._setViewHtml(
      '<div class="medium">' +
        '<div class="medium-top">' +
          '<button type="button" class="medium-bowl" data-size="full" aria-label="Full View">' +
            '<div class="bowl med ' + (lightOn ? "" : "light-off") + '" style="--led:' + ledRgb + '">' +
              '<div class="halo"></div><div class="cast"></div><div class="body"></div><div class="led"></div><div class="well"></div>' +
              '<canvas class="sand-canvas" width="300" height="300"></canvas>' +
              '<div class="sandshade"></div><div class="glass"></div>' +
            "</div>" +
          "</button>" +
          '<div class="medium-info">' +
            '<div class="medium-head">' +
              '<span class="eyebrow">HOMEDICS DRIFT</span>' +
            "</div>" +
            '<div class="medium-status"><span class="status-dot ' + status.cls + '"></span><span>' + escapeHtml(statusText) + "</span></div>" +
            '<button type="button" class="medium-title" data-size="full" aria-label="Full View">' + escapeHtml(nowTitle) + "</button>" +
            '<div class="compact-ctrls medium-ctrls">' +
              '<button type="button" class="cb" data-act="prev" aria-label="Prev"' + (!f.player ? " disabled" : "") + ">" + ICONS.prev + "</button>" +
              '<button type="button" class="cb main" data-act="' + (playing ? "pause" : "play") + '" aria-label="' + (playing ? "Pause" : "Play") + '"' + (!f.player ? " disabled" : "") + '><span class="ring">' + (playing ? ICONS.pause : ICONS.play) + "</span></button>" +
              '<button type="button" class="cb" data-act="next" aria-label="Next"' + (!f.player ? " disabled" : "") + ">" + ICONS.next + "</button>" +
              '<button type="button" class="cb power ' + (powerOn ? "on" : "") + '" data-act="power" aria-label="' + (powerOn ? "Power On" : "Power Off") + '"' + (!f.power ? " disabled" : "") + ">" + ICONS.power + "</button>" +
            "</div>" +
          "</div>" +
          (this._sizeBtnsHtml("medium") ? '<div class="medium-side">' + this._sizeBtnsHtml("medium") + "</div>" : "") +
        "</div>" +
        '<div class="panel medium-panel">' +
          '<div class="sl ' + (!f.light ? "disabled" : "") + '">' +
            '<div class="hd">' +
              '<button type="button" class="n" data-act="toggle-light" title="Toggle Rim Light">' + ICONS.sun + "<span>Brightness</span></button>" +
              '<div class="v"><span class="bright-val">' + brightPct + "</span><small>%</small></div>" +
            "</div>" +
            '<div class="slider-wrap">' +
              '<canvas class="slider-art bright-art" data-value="' + brightPct + '" aria-hidden="true"></canvas>' +
              '<input type="range" class="slider-input" style="--fill:' + brightPct + '%" data-slider="bright" min="0" max="100" value="' + brightPct + '"' + (!f.light ? " disabled" : "") + ' aria-label="Brightness">' +
            "</div>" +
          "</div>" +
          '<div class="sl ' + (!f.speed ? "disabled" : "") + '">' +
            '<div class="hd">' +
              '<div class="n">' + ICONS.speed + "<span>Speed</span></div>" +
              '<div class="v"><span class="speed-val">' + speedPct + "</span><small>%</small></div>" +
            "</div>" +
            '<div class="slider-wrap">' +
              '<canvas class="slider-art speed-art" data-value="' + speedPct + '" aria-hidden="true"></canvas>' +
              '<input type="range" class="slider-input" style="--fill:' + speedPct + '%" data-slider="speed" min="0" max="100" value="' + speedPct + '"' + (!f.speed ? " disabled" : "") + ' aria-label="Speed">' +
            "</div>" +
          "</div>" +
        "</div>" +
      "</div>"
    );
    this._paintSandCanvas();
    this._paintSliders();
    requestAnimationFrame(() => this._paintSliders());
    if (!this._renderSkipped) this._bindMediumEvents();
  }

  _bindMediumEvents() {
    // Reuse the player bindings for transport tabs, light toggle, sliders and size buttons.
    this._bindPlayerEvents();
    const root = this._viewRoot;
    const f = this._found || {};
    root.querySelectorAll(".compact-ctrls .cb").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const act = btn.dataset.act;
        if (act === "power" && f.power) {
          const on = this._state(f.power) === "on";
          this._call("switch", on ? "turn_off" : "turn_on", { entity_id: f.power });
        } else if (f.player) {
          const svc = { prev: "media_previous_track", play: "media_play", pause: "media_pause", next: "media_next_track" }[act];
          if (svc) this._call("media_player", svc, { entity_id: f.player });
        }
      });
    });
  }

  _collapseBtnHtml() {
    return '<button type="button" class="collapse-btn" data-collapse aria-label="Collapse" title="Collapse"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 15 6-6 6 6"/></svg></button>';
  }

  _renderCollapsed() {
    const f = this._found || {};
    const { nowTitle } = this._bowlArtState();
    const status = this._getStatusInfo();
    const playing = this._state(f.player) === "playing";
    const powerOn = this._state(f.power) === "on" || playing || this._state(f.player) === "paused";
    const lightOn = this._state(f.light) === "on";
    const ledRgb = this._getLedRgb();
    let statusText = status.label;
    if (status.label === "Drawing" || status.label === "Paused") statusText = status.label + " \u00b7 " + this._shownProgress + "%";
    else if (status.label === "Ready") statusText = "Idle";
    else if (status.label === "Standby") statusText = "Off";

    this._setViewHtml(
      '<div class="compact">' +
        '<button type="button" class="compact-bowl" data-size="full" aria-label="Full View">' +
          '<div class="bowl mini ' + (lightOn ? "" : "light-off") + '" style="--led:' + ledRgb + '">' +
            '<div class="halo"></div><div class="cast"></div><div class="body"></div><div class="led"></div><div class="well"></div>' +
            '<canvas class="sand-canvas" width="220" height="220"></canvas>' +
            '<div class="sandshade"></div><div class="glass"></div>' +
          "</div>" +
        "</button>" +
        '<div class="compact-mid">' +
          '<button type="button" class="compact-info" data-size="full" aria-label="Full View">' +
            '<span class="compact-status"><span class="status-dot ' + status.cls + '"></span><span>' + escapeHtml(statusText) + "</span></span>" +
            '<span class="compact-title">' + escapeHtml(nowTitle) + "</span>" +
          "</button>" +
          '<div class="compact-ctrls">' +
            '<button type="button" class="cb" data-act="prev" aria-label="Prev"' + (!f.player ? " disabled" : "") + ">" + ICONS.prev + "</button>" +
            '<button type="button" class="cb main" data-act="' + (playing ? "pause" : "play") + '" aria-label="' + (playing ? "Pause" : "Play") + '"' + (!f.player ? " disabled" : "") + '><span class="ring">' + (playing ? ICONS.pause : ICONS.play) + "</span></button>" +
            '<button type="button" class="cb" data-act="next" aria-label="Next"' + (!f.player ? " disabled" : "") + ">" + ICONS.next + "</button>" +
            '<button type="button" class="cb power ' + (powerOn ? "on" : "") + '" data-act="power" aria-label="' + (powerOn ? "Power On" : "Power Off") + '"' + (!f.power ? " disabled" : "") + ">" + ICONS.power + "</button>" +
          "</div>" +
        "</div>" +
        this._sizeBtnsHtml("mini") +
      "</div>"
    );
    this._paintSandCanvas();
    if (!this._renderSkipped) this._bindCollapsedEvents();
  }

  _bindCollapsedEvents() {
    const root = this._viewRoot;
    const f = this._found || {};
    this._bindSizeButtons();
    root.querySelectorAll(".compact-ctrls .cb").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const act = btn.dataset.act;
        if (act === "power" && f.power) {
          const on = this._state(f.power) === "on";
          this._call("switch", on ? "turn_off" : "turn_on", { entity_id: f.power });
        } else if (f.player) {
          const svc = { prev: "media_previous_track", play: "media_play", pause: "media_pause", next: "media_next_track" }[act];
          if (svc) this._call("media_player", svc, { entity_id: f.player });
        }
      });
    });
  }

  _setSize(size) {
    if (this._config && this._config.force_full === true) size = "full";
    if (!["mini", "medium", "full"].includes(size) || size === this._size) return;
    this._stopAnim();
    this._size = size;
    this._expanded = size === "full";
    if (size !== "full") this._drawer = null;
    if (size === "mini" || size === "medium") this._compactPref = size;
    this._lastViewHtml = null;
    this._grooveDirty = true;
    this._render();
    // Canvases are new after a size change; repaint on the next frame too so
    // slider art and the bowl match their fresh dimensions.
    requestAnimationFrame(() => {
      this._paintSandCanvas();
      this._paintSliders();
    });
  }

  _bindSizeButtons() {
    const root = this._viewRoot;
    root.querySelectorAll("[data-size]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        this._setSize(btn.dataset.size);
      });
    });
    root.querySelectorAll("[data-size-toggle]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        this._setSize(btn.dataset.sizeToggle);
      });
    });
    // Collapsing Full returns to the compact size last chosen (or Default Size).
    root.querySelectorAll("[data-size-collapse]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        this._setSize(this._compactPref === "medium" ? "medium" : "mini");
      });
    });
  }

  _bindCollapseButtons() {
    this._bindSizeButtons();
  }

  _bindCommonNav() {
    this._bindCollapseButtons();
    this._viewRoot.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.dataset.tab;
        if (next && next !== this._tab) {
          this._tab = next;
          this._render();
        }
      });
    });
  }

  _bindPlayerEvents() {
    this._bindCommonNav();
    const root = this._viewRoot;
    const f = this._found || {};

    // Transport buttons
    root.querySelectorAll(".trans .tb").forEach((btn) => {
      btn.addEventListener("click", () => {
        const act = btn.dataset.act;
        if (act === "power" && f.power) {
          const on = this._state(f.power) === "on";
          this._call("switch", on ? "turn_off" : "turn_on", { entity_id: f.power });
        } else if (act === "stop-after" && f.stopAfter) {
          const on = this._state(f.stopAfter) === "on";
          this._call("switch", on ? "turn_off" : "turn_on", { entity_id: f.stopAfter });
        } else if (f.player) {
          const svc = { prev: "media_previous_track", play: "media_play", pause: "media_pause", next: "media_next_track" }[act];
          if (svc) this._call("media_player", svc, { entity_id: f.player });
        }
      });
    });

    // Light toggle
    root.querySelectorAll('[data-act="toggle-light"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!f.light) return;
        const on = this._state(f.light) === "on";
        this._call("light", on ? "turn_off" : "turn_on", { entity_id: f.light });
      });
    });

    // Sliders
    const bindSlider = (name, onCommit) => {
      const inp = root.querySelector(`[data-slider="${name}"]`);
      if (!inp) return;
      const fill = root.querySelector(`.${name}-fill`);
      const knob = root.querySelector(`.${name}-knob`);
      const valEl = root.querySelector(`.${name}-val`);
      inp.addEventListener("input", () => {
        const v = Number(inp.value);
        this._dragField = name;
        this._dragVal = v;
        const art = root.querySelector('.' + name + '-art');
        if (art) { art.dataset.value = String(v); this._paintSlider(art, v); }
        if (valEl) valEl.textContent = String(v);
      });
      inp.addEventListener("change", () => {
        const v = Number(inp.value);
        this._dragField = null;
        onCommit(v);
      });
    };

    bindSlider("bright", (pct) => {
      if (!f.light) return;
      if (pct <= 0) {
        this._call("light", "turn_off", { entity_id: f.light });
      } else {
        const brightness = Math.max(1, Math.min(255, Math.round((pct / 100) * 255)));
        this._call("light", "turn_on", { entity_id: f.light, brightness });
      }
    });

    bindSlider("speed", (pct) => {
      if (!f.speed) return;
      this._call("number", "set_value", { entity_id: f.speed, value: Math.round(pct) });
    });

    // Quick action drawers
    root.querySelectorAll("[data-drawer]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = btn.dataset.drawer;
        if (d === "close" || this._drawer === d) this._drawer = null;
        else this._drawer = d;
        this._render();
      });
    });

    // Clean sand
    root.querySelector('[data-act="clean"]')?.addEventListener("click", () => {
      if (!f.clean) return;
      this._call("button", "press", { entity_id: f.clean });
      this._showToast("Cleaning sand…");
    });

    // Bottom library row: tap draws that design on the table and stays on Player.
    root.querySelectorAll("[data-quick-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const name = btn.dataset.quickPick;
        this._picked = name;
        this._playDesign(name);
        this._lastViewHtml = null;
        this._render();
      });
    });

    // Color swatches drawer
    root.querySelectorAll("[data-rgb]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!f.light) return;
        const rgb = btn.dataset.rgb.split(",").map(Number);
        this._call("light", "turn_on", { entity_id: f.light, rgb_color: rgb });
      });
    });
    root.querySelector('[data-act="more-colors"]')?.addEventListener("click", () => {
      if (!f.light) return;
      this.dispatchEvent(new CustomEvent("hass-more-info", {
        detail: { entityId: f.light },
        bubbles: true,
        composed: true,
      }));
    });

    // Create drawer
    root.querySelector('[data-field="aiPrompt"]')?.addEventListener("input", (e) => {
      this._aiPrompt = e.target.value;
    });
    root.querySelector('[data-field="importUrl"]')?.addEventListener("input", (e) => {
      this._importUrl = e.target.value;
    });
    root.querySelector('[data-act="ai-draw"]')?.addEventListener("click", () => {
      const text = (this._aiPrompt || "").trim();
      if (!text || !this._deviceId) {
        this._showToast("Describe a pattern prompt first.");
        return;
      }
      if (f.prompt) this._call("text", "set_value", { entity_id: f.prompt, value: text });
      const powerOn = this._state(f.power) === "on";
      this._call("homedics_drift", "ai_draw", { device_id: this._deviceId, prompt: text, play: powerOn });
      this._showToast("Generating AI pattern…");
    });
    root.querySelector('[data-act="import-url"]')?.addEventListener("click", () => {
      const url = (this._importUrl || "").trim();
      if (!url || !this._deviceId || !this._hass) {
        this._importStatus = "Paste a .thr or .gcode link first.";
        this._render();
        return;
      }
      this._importStatus = "Importing…";
      this._render();
      this._hass
        .callService("homedics_drift", "import_pattern_url", { device_id: this._deviceId, url }, undefined, true)
        .then((res) => {
          const body = (res && (res.response || res)) || {};
          const stored = Number(body.stored || 0);
          const skipped = body.skipped || [];
          this._importStatus = skipped.length ? `Stored ${stored}. Skipped: ${skipped.join(", ")}` : `Stored ${stored}.`;
          this._loadMine();
          this._render();
        })
        .catch((err) => {
          this._importStatus = (err && err.message) || "Could not import that link.";
          this._render();
        });
    });

    // More drawer selects & buttons
    root.querySelectorAll("[data-select-go]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const role = btn.dataset.selectGo;
        const sel = root.querySelector(`[data-select-role="${role}"]`);
        const val = sel && sel.value;
        if (role === "inbox") {
          if (val && f.inbox) this._call("select", "select_option", { entity_id: f.inbox, option: val });
          if (f.upload) this._call("button", "press", { entity_id: f.upload });
          return;
        }
        if (val && f[role]) this._call("select", "select_option", { entity_id: f[role], option: val });
      });
    });
    root.querySelector('[data-act="random"]')?.addEventListener("click", () => {
      if (f.random) this._call("button", "press", { entity_id: f.random });
    });
    root.querySelector('[data-act="reconnect"]')?.addEventListener("click", () => {
      if (f.reconnect) this._call("button", "press", { entity_id: f.reconnect });
    });
  }

  _bindGalleryEvents() {
    this._bindCommonNav();
    const root = this._viewRoot;
    const f = this._found || {};

    root.querySelector('[data-focus-key="gallery-search"]')?.addEventListener("input", (e) => {
      this._search = e.target.value;
      this._render();
    });

    root.querySelectorAll("[data-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this._category = btn.dataset.cat;
        this._render();
      });
    });

    root.querySelectorAll("[data-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const name = btn.dataset.pick;
        this._picked = name;
        this._playDesign(name, { mine: this._category === "My Patterns" });
        this._lastViewHtml = null;
        this._render();
      });
    });

    root.querySelector('[data-act="favorite"]')?.addEventListener("click", () => {
      if (!this._picked || !this._deviceId) return;
      const favs = (f.favorites && this._attr(f.favorites, "options")) || [];
      const loved = favs.includes(this._picked);
      this._call("homedics_drift", "set_favorite", { device_id: this._deviceId, name: this._picked, favorite: !loved });
    });

    root.querySelector('[data-act="draw-picked"]')?.addEventListener("click", () => {
      const name = this._picked;
      if (!name) return;
      this._playDesign(name, { mine: this._category === "My Patterns" });
      this._tab = "player";
      this._lastViewHtml = null;
      this._render();
    });
  }
}

if (!customElements.get("drift-table-card")) {
  customElements.define("drift-table-card", DriftTableCard);
}
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "drift-table-card")) {
  window.customCards.push({
    type: "drift-table-card",
    name: "Drift Table",
    description: "Sand table with Mini, Medium, and Full studio views, gallery, weather, and photo drawing",
  });
}
