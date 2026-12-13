

export const GAME_CSS = `:root {
  /* Punk-comic palette */
  --background: 45 25% 94%;
  --foreground: 0 0% 8%;

  --ink: 0 0% 8%;
  --paper: 45 25% 94%;
  --hot-pink: 330 95% 58%;
  --electric-yellow: 52 100% 55%;
  --acid-green: 90 80% 55%;
  --sky-blast: 200 90% 60%;
  --neon-cyan: 186 100% 58%;
  --brick: 12 55% 40%;
  --night: 240 35% 12%;

  --card: 0 0% 100%;
  --card-foreground: 222.2 84% 4.9%;

  --popover: 0 0% 100%;
  --popover-foreground: 222.2 84% 4.9%;

  --primary: 222.2 47.4% 11.2%;
  --primary-foreground: 210 40% 98%;

  --secondary: 210 40% 96.1%;
  --secondary-foreground: 222.2 47.4% 11.2%;

  --muted: 210 40% 96.1%;
  --muted-foreground: 215.4 16.3% 46.9%;

  --accent: 210 40% 96.1%;
  --accent-foreground: 222.2 47.4% 11.2%;

  --destructive: 0 84.2% 60.2%;
  --destructive-foreground: 210 40% 98%;

  --border: 214.3 31.8% 91.4%;
  --input: 214.3 31.8% 91.4%;
  --ring: 222.2 84% 4.9%;

  --radius: 0.5rem;

  --sidebar-background: 0 0% 98%;

  --sidebar-foreground: 240 5.3% 26.1%;

  --sidebar-primary: 240 5.9% 10%;

  --sidebar-primary-foreground: 0 0% 98%;

  --sidebar-accent: 240 4.8% 95.9%;

  --sidebar-accent-foreground: 240 5.9% 10%;

  --sidebar-border: 220 13% 91%;

  --sidebar-ring: 217.2 91.2% 59.8%;
}
*{border-color:hsl(var(--border))}
body{background:hsl(var(--background));color:hsl(var(--foreground))}
/*! tailwindcss v4.3.3 | MIT License | https://tailwindcss.com */
@layer properties;
@layer theme, base, components, utilities;
@layer theme {
:root, :host {
  --font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue",
    "Noto Sans", Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji",
    "Segoe UI Symbol", "Noto Color Emoji";
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono",
    "Courier New", monospace;
  --color-black: #000;
  --color-white: #fff;
  --spacing: 0.25rem;
  --container-md: 28rem;
  --container-2xl: 42rem;
  --text-xs: 0.75rem;
  --text-xs--line-height: calc(1 / 0.75);
  --text-sm: 0.875rem;
  --text-sm--line-height: calc(1.25 / 0.875);
  --text-base: 1rem;
  --text-base--line-height: calc(1.5 / 1);
  --text-lg: 1.125rem;
  --text-lg--line-height: calc(1.75 / 1.125);
  --text-xl: 1.25rem;
  --text-xl--line-height: calc(1.75 / 1.25);
  --text-2xl: 1.5rem;
  --text-2xl--line-height: calc(2 / 1.5);
  --text-3xl: 1.875rem;
  --text-3xl--line-height: calc(2.25 / 1.875);
  --text-5xl: 3rem;
  --text-5xl--line-height: 1;
  --tracking-wider: 0.05em;
  --tracking-widest: 0.1em;
  --leading-tight: 1.25;
  --leading-relaxed: 1.625;
  --radius-md: calc(var(--radius) - 2px);
  --blur-sm: 8px;
  --default-transition-duration: 150ms;
  --default-transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  --default-font-family: var(--font-sans);
  --default-mono-font-family: var(--font-mono);
  --color-ink: hsl(var(--ink));
  --color-paper: hsl(var(--paper));
  --color-hot-pink: hsl(var(--hot-pink));
  --color-electric-yellow: hsl(var(--electric-yellow));
  --color-acid-green: hsl(var(--acid-green));
  --color-sky-blast: hsl(var(--sky-blast));
  --color-night: hsl(var(--night));
}
}
@layer base {
*, ::after, ::before, ::backdrop, ::file-selector-button {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  border: 0 solid;
}
html, :host {
  line-height: 1.5;
  -webkit-text-size-adjust: 100%;
  tab-size: 4;
  font-family: var(--default-font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji");
  font-feature-settings: var(--default-font-feature-settings, normal);
  font-variation-settings: var(--default-font-variation-settings, normal);
  -webkit-tap-highlight-color: transparent;
}
hr {
  height: 0;
  color: inherit;
  border-top-width: 1px;
}
abbr:where([title]) {
  -webkit-text-decoration: underline dotted;
  text-decoration: underline dotted;
}
h1, h2, h3, h4, h5, h6 {
  font-size: inherit;
  font-weight: inherit;
}
a {
  color: inherit;
  -webkit-text-decoration: inherit;
  text-decoration: inherit;
}
b, strong {
  font-weight: bolder;
}
code, kbd, samp, pre {
  font-family: var(--default-mono-font-family, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace);
  font-feature-settings: var(--default-mono-font-feature-settings, normal);
  font-variation-settings: var(--default-mono-font-variation-settings, normal);
  font-size: 1em;
}
small {
  font-size: 80%;
}
sub, sup {
  font-size: 75%;
  line-height: 0;
  position: relative;
  vertical-align: baseline;
}
sub {
  bottom: -0.25em;
}
sup {
  top: -0.5em;
}
table {
  text-indent: 0;
  border-color: inherit;
  border-collapse: collapse;
}
:-moz-focusring:where(:not(iframe)) {
  outline: auto;
}
progress {
  vertical-align: baseline;
}
summary {
  display: list-item;
}
ol, ul, menu {
  list-style: none;
}
img, svg, video, canvas, audio, iframe, embed, object {
  display: block;
  vertical-align: middle;
}
img, video {
  max-width: 100%;
  height: auto;
}
button, input, select, optgroup, textarea, ::file-selector-button {
  font: inherit;
  font-feature-settings: inherit;
  font-variation-settings: inherit;
  letter-spacing: inherit;
  color: inherit;
  border-radius: 0;
  background-color: transparent;
  opacity: 1;
}
:where(select:is([multiple], [size])) optgroup {
  font-weight: bolder;
}
:where(select:is([multiple], [size])) optgroup option {
  padding-inline-start: 20px;
}
::file-selector-button {
  margin-inline-end: 4px;
}
::placeholder {
  opacity: 1;
}
@supports (not (-webkit-appearance: -apple-pay-button))  or (contain-intrinsic-size: 1px) {
  ::placeholder {
    color: currentcolor;
    @supports (color: color-mix(in lab, red, red)) {
      color: color-mix(in oklab, currentcolor 50%, transparent);
    }
  }
}
textarea {
  resize: vertical;
}
::-webkit-search-decoration {
  -webkit-appearance: none;
}
::-webkit-date-and-time-value {
  min-height: 1lh;
  text-align: inherit;
}
::-webkit-datetime-edit {
  display: inline-flex;
}
::-webkit-datetime-edit-fields-wrapper {
  padding: 0;
}
::-webkit-datetime-edit, ::-webkit-datetime-edit-year-field, ::-webkit-datetime-edit-month-field, ::-webkit-datetime-edit-day-field, ::-webkit-datetime-edit-hour-field, ::-webkit-datetime-edit-minute-field, ::-webkit-datetime-edit-second-field, ::-webkit-datetime-edit-millisecond-field, ::-webkit-datetime-edit-meridiem-field {
  padding-block: 0;
}
::-webkit-calendar-picker-indicator {
  line-height: 1;
}
:-moz-ui-invalid {
  box-shadow: none;
}
button, input:where([type="button"], [type="reset"], [type="submit"]), ::file-selector-button {
  appearance: button;
}
::-webkit-inner-spin-button, ::-webkit-outer-spin-button {
  height: auto;
}
[hidden]:where(:not([hidden="until-found"])) {
  display: none !important;
}
}
@layer utilities {
.pointer-events-auto {
  pointer-events: auto;
}
.pointer-events-none {
  pointer-events: none;
}
.invisible {
  visibility: hidden;
}
.visible {
  visibility: visible;
}
.absolute {
  position: absolute;
}
.fixed {
  position: fixed;
}
.relative {
  position: relative;
}
.inset-0 {
  inset: 0px;
}
.inset-x-0 {
  inset-inline: 0px;
}
.top-0\\.5 {
  top: calc(var(--spacing) * 0.5);
}
.top-3 {
  top: calc(var(--spacing) * 3);
}
.top-14 {
  top: calc(var(--spacing) * 14);
}
.-right-1 {
  right: calc(var(--spacing) * -1);
}
.right-0\\.5 {
  right: calc(var(--spacing) * 0.5);
}
.right-1 {
  right: var(--spacing);
}
.right-3 {
  right: calc(var(--spacing) * 3);
}
.right-14 {
  right: calc(var(--spacing) * 14);
}
.right-\\[6\\.25rem\\] {
  right: 6.25rem;
}
.right-\\[9rem\\] {
  right: 9rem;
}
.-bottom-1 {
  bottom: calc(var(--spacing) * -1);
}
.bottom-0 {
  bottom: 0px;
}
.left-0\\.5 {
  left: calc(var(--spacing) * 0.5);
}
.left-3 {
  left: calc(var(--spacing) * 3);
}
.z-10 {
  z-index: 10;
}
.z-30 {
  z-index: 30;
}
.z-40 {
  z-index: 40;
}
.z-\\[60\\] {
  z-index: 60;
}
.mx-0\\.5 {
  margin-inline: calc(var(--spacing) * 0.5);
}
.mx-auto {
  margin-inline: auto;
}
.my-3 {
  margin-block: calc(var(--spacing) * 3);
}
.mt-0\\.5 {
  margin-top: calc(var(--spacing) * 0.5);
}
.mt-1 {
  margin-top: var(--spacing);
}
.mt-2 {
  margin-top: calc(var(--spacing) * 2);
}
.mt-3 {
  margin-top: calc(var(--spacing) * 3);
}
.mr-1 {
  margin-right: var(--spacing);
}
.mr-2 {
  margin-right: calc(var(--spacing) * 2);
}
.mb-1 {
  margin-bottom: var(--spacing);
}
.mb-2 {
  margin-bottom: calc(var(--spacing) * 2);
}
.ml-2 {
  margin-left: calc(var(--spacing) * 2);
}
.block {
  display: block;
}
.flex {
  display: flex;
}
.grid {
  display: grid;
}
.hidden {
  display: none;
}
.inline-block {
  display: inline-block;
}
.inline-flex {
  display: inline-flex;
}
.table {
  display: table;
}
.aspect-\\[3\\/4\\] {
  aspect-ratio: 3/4;
}
.aspect-\\[1024\\/576\\] {
  aspect-ratio: 1024/576;
}
.h-3 {
  height: calc(var(--spacing) * 3);
}
.h-4 {
  height: calc(var(--spacing) * 4);
}
.h-5 {
  height: calc(var(--spacing) * 5);
}
.h-6 {
  height: calc(var(--spacing) * 6);
}
.h-7 {
  height: calc(var(--spacing) * 7);
}
.h-9 {
  height: calc(var(--spacing) * 9);
}
.h-10 {
  height: calc(var(--spacing) * 10);
}
.h-32 {
  height: calc(var(--spacing) * 32);
}
.h-\\[100dvh\\] {
  height: 100dvh;
}
.h-auto {
  height: auto;
}
.h-full {
  height: 100%;
}
.max-h-36 {
  max-height: calc(var(--spacing) * 36);
}
.max-h-40 {
  max-height: calc(var(--spacing) * 40);
}
.max-h-\\[60vh\\] {
  max-height: 60vh;
}
.max-h-\\[90dvh\\] {
  max-height: 90dvh;
}
.min-h-0 {
  min-height: 0px;
}
.w-3 {
  width: calc(var(--spacing) * 3);
}
.w-4 {
  width: calc(var(--spacing) * 4);
}
.w-5 {
  width: calc(var(--spacing) * 5);
}
.w-6 {
  width: calc(var(--spacing) * 6);
}
.w-7 {
  width: calc(var(--spacing) * 7);
}
.w-10 {
  width: calc(var(--spacing) * 10);
}
.w-20 {
  width: calc(var(--spacing) * 20);
}
.w-24 {
  width: calc(var(--spacing) * 24);
}
.w-\\[1\\.1em\\] {
  width: 1.1em;
}
.w-\\[80px\\] {
  width: 80px;
}
.w-full {
  width: 100%;
}
.max-w-2xl {
  max-width: var(--container-2xl);
}
.max-w-\\[1024px\\] {
  max-width: 1024px;
}
.max-w-md {
  max-width: var(--container-md);
}
.min-w-0 {
  min-width: 0px;
}
.min-w-\\[72px\\] {
  min-width: 72px;
}
.flex-1 {
  flex: 1;
}
.shrink-0 {
  flex-shrink: 0;
}
.-translate-y-0\\.5 {
  --tw-translate-y: calc(var(--spacing) * -0.5);
  translate: var(--tw-translate-x) var(--tw-translate-y);
}
.transform {
  transform: var(--tw-rotate-x,) var(--tw-rotate-y,) var(--tw-rotate-z,) var(--tw-skew-x,) var(--tw-skew-y,);
}
.cursor-not-allowed {
  cursor: not-allowed;
}
.\\[touch-action\\:pan-y\\] {
  touch-action: pan-y;
}
.touch-none {
  touch-action: none;
}
.resize {
  resize: both;
}
.list-disc {
  list-style-type: disc;
}
.auto-rows-\\[1fr\\] {
  grid-auto-rows: 1fr;
}
.grid-cols-1 {
  grid-template-columns: repeat(1, minmax(0, 1fr));
}
.grid-cols-2 {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.grid-cols-3 {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.grid-cols-\\[1fr_auto_1fr\\] {
  grid-template-columns: 1fr auto 1fr;
}
.grid-cols-\\[96px_1fr_96px\\] {
  grid-template-columns: 96px 1fr 96px;
}
.grid-cols-\\[110px_1fr_36px\\] {
  grid-template-columns: 110px 1fr 36px;
}
.flex-col {
  flex-direction: column;
}
.flex-wrap {
  flex-wrap: wrap;
}
.items-baseline {
  align-items: baseline;
}
.items-center {
  align-items: center;
}
.items-end {
  align-items: flex-end;
}
.items-stretch {
  align-items: stretch;
}
.justify-between {
  justify-content: space-between;
}
.justify-center {
  justify-content: center;
}
.justify-start {
  justify-content: flex-start;
}
.gap-0\\.5 {
  gap: calc(var(--spacing) * 0.5);
}
.gap-1 {
  gap: var(--spacing);
}
.gap-1\\.5 {
  gap: calc(var(--spacing) * 1.5);
}
.gap-2 {
  gap: calc(var(--spacing) * 2);
}
.gap-3 {
  gap: calc(var(--spacing) * 3);
}
.gap-4 {
  gap: calc(var(--spacing) * 4);
}
:where(.space-y-1\\.5 > :not(:last-child)) {
  --tw-space-y-reverse: 0;
  margin-block-start: calc(calc(var(--spacing) * 1.5) * var(--tw-space-y-reverse));
  margin-block-end: calc(calc(var(--spacing) * 1.5) * calc(1 - var(--tw-space-y-reverse)));
}
:where(.space-y-2 > :not(:last-child)) {
  --tw-space-y-reverse: 0;
  margin-block-start: calc(calc(var(--spacing) * 2) * var(--tw-space-y-reverse));
  margin-block-end: calc(calc(var(--spacing) * 2) * calc(1 - var(--tw-space-y-reverse)));
}
:where(.space-y-4 > :not(:last-child)) {
  --tw-space-y-reverse: 0;
  margin-block-start: calc(calc(var(--spacing) * 4) * var(--tw-space-y-reverse));
  margin-block-end: calc(calc(var(--spacing) * 4) * calc(1 - var(--tw-space-y-reverse)));
}
.gap-x-5 {
  column-gap: calc(var(--spacing) * 5);
}
.truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.overflow-auto {
  overflow: auto;
}
.overflow-hidden {
  overflow: hidden;
}
.overflow-x-hidden {
  overflow-x: hidden;
}
.overflow-y-auto {
  overflow-y: auto;
}
.overscroll-contain {
  overscroll-behavior: contain;
}
.rounded {
  border-radius: 0.25rem;
}
.rounded-full {
  border-radius: calc(infinity * 1px);
}
.rounded-md {
  border-radius: var(--radius-md);
}
.border {
  border-style: var(--tw-border-style);
  border-width: 1px;
}
.border-2 {
  border-style: var(--tw-border-style);
  border-width: 2px;
}
.border-4 {
  border-style: var(--tw-border-style);
  border-width: 4px;
}
.border-\\[3px\\] {
  border-style: var(--tw-border-style);
  border-width: 3px;
}
.border-t {
  border-top-style: var(--tw-border-style);
  border-top-width: 1px;
}
.border-b {
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
}
.border-b-2 {
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 2px;
}
.border-acid-green {
  border-color: var(--color-acid-green);
}
/* the menu frames: a pink line with a cyan line alongside it inside, each with a highlight that flows round it and a flicker.
   The lines are drawn over the element's edge (the pseudo-elements), so the element keeps its own size and its text stays as it is. */
.neon-edge {
  position: relative;
}
.neon-edge::before,
.neon-edge::after {
  content: "";
  position: absolute;
  pointer-events: none;
  border-radius: inherit;
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
}
.neon-edge::after {
  inset: 0;
  padding: 2px;
  background: linear-gradient(90deg, hsl(var(--hot-pink)) 0%, #ffe3f1 25%, hsl(var(--hot-pink)) 50%, #ffe3f1 75%, hsl(var(--hot-pink)) 100%) 0 0 / 200% 100%;
  animation: neon-flow 1.8s linear infinite, neon-flicker 2.9s linear infinite;
}
.neon-edge::before {
  inset: 4px;
  padding: 2px;
  background: linear-gradient(90deg, hsl(var(--neon-cyan)) 0%, #e8ffff 25%, hsl(var(--neon-cyan)) 50%, #e8ffff 75%, hsl(var(--neon-cyan)) 100%) 0 0 / 200% 100%;
  animation: neon-flow-rev 2.4s linear infinite, neon-flicker 3.7s linear infinite reverse;
}
@keyframes neon-flow {
  from { background-position: 0% 0%; }
  to { background-position: 100% 0%; }
}
@keyframes neon-flow-rev {
  from { background-position: 100% 0%; }
  to { background-position: 0% 0%; }
}
@keyframes neon-flicker {
  0%, 100% { opacity: 1; }
  6% { opacity: 0.4; }
  8% { opacity: 1; }
  37% { opacity: 0.65; }
  39% { opacity: 1; }
  71% { opacity: 0.3; }
  73% { opacity: 1; }
}
.border-electric-yellow {
  border-color: var(--color-electric-yellow);
}
.border-electric-yellow\\/60 {
  border-color: color-mix(in srgb, hsl(var(--electric-yellow)) 60%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, var(--color-electric-yellow) 60%, transparent);
  }
}
.border-hot-pink {
  border-color: var(--color-hot-pink);
}
.border-ink {
  border-color: var(--color-ink);
}
.border-ink\\/40 {
  border-color: color-mix(in srgb, hsl(var(--ink)) 40%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, var(--color-ink) 40%, transparent);
  }
}
.border-ink\\/60 {
  border-color: color-mix(in srgb, hsl(var(--ink)) 60%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, var(--color-ink) 60%, transparent);
  }
}
.border-paper\\/15 {
  border-color: color-mix(in srgb, hsl(var(--paper)) 15%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, var(--color-paper) 15%, transparent);
  }
}
.border-paper\\/40 {
  border-color: color-mix(in srgb, hsl(var(--paper)) 40%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, var(--color-paper) 40%, transparent);
  }
}
.border-white {
  border-color: var(--color-white);
}
.bg-black\\/40 {
  background-color: color-mix(in srgb, #000 40%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--color-black) 40%, transparent);
  }
}
.bg-black\\/55 {
  background-color: color-mix(in srgb, #000 55%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--color-black) 55%, transparent);
  }
}
.bg-electric-yellow {
  background-color: var(--color-electric-yellow);
}
.bg-hot-pink {
  background-color: var(--color-hot-pink);
}
.bg-ink {
  background-color: var(--color-ink);
}
.bg-ink\\/80 {
  background-color: color-mix(in srgb, hsl(var(--ink)) 80%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--color-ink) 80%, transparent);
  }
}
.bg-ink\\/90 {
  background-color: color-mix(in srgb, hsl(var(--ink)) 90%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--color-ink) 90%, transparent);
  }
}
.bg-ink\\/95 {
  background-color: color-mix(in srgb, hsl(var(--ink)) 95%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--color-ink) 95%, transparent);
  }
}
.bg-night {
  background-color: var(--color-night);
}
.bg-night\\/40 {
  background-color: color-mix(in srgb, hsl(var(--night)) 40%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--color-night) 40%, transparent);
  }
}
.bg-paper\\/20 {
  background-color: color-mix(in srgb, hsl(var(--paper)) 20%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--color-paper) 20%, transparent);
  }
}
.bg-paper\\/30 {
  background-color: color-mix(in srgb, hsl(var(--paper)) 30%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--color-paper) 30%, transparent);
  }
}
.bg-sky-blast {
  background-color: var(--color-sky-blast);
}
.bg-white {
  background-color: var(--color-white);
}
.bg-\\[linear-gradient\\(180deg\\,transparent_60\\%\\,hsl\\(330_80\\%_20\\%\\/0\\.4\\)\\)\\] {
  background-image: linear-gradient(180deg,transparent 60%,hsl(330 80% 20%/0.4));
}
.bg-\\[radial-gradient\\(ellipse_at_top\\,hsl\\(280_60\\%_18\\%\\)\\,hsl\\(0_0\\%_5\\%\\)_70\\%\\)\\] {
  background-image: radial-gradient(ellipse at top,hsl(280 60% 18%),hsl(0 0% 5%) 70%);
}
.object-contain {
  object-fit: contain;
}
.object-cover {
  object-fit: cover;
}
.p-1 {
  padding: var(--spacing);
}
.p-1\\.5 {
  padding: calc(var(--spacing) * 1.5);
}
.p-2 {
  padding: calc(var(--spacing) * 2);
}
.p-3 {
  padding: calc(var(--spacing) * 3);
}
.p-4 {
  padding: calc(var(--spacing) * 4);
}
.px-1 {
  padding-inline: var(--spacing);
}
.px-2 {
  padding-inline: calc(var(--spacing) * 2);
}
.px-3 {
  padding-inline: calc(var(--spacing) * 3);
}
.px-6 {
  padding-inline: calc(var(--spacing) * 6);
}
.py-0\\.5 {
  padding-block: calc(var(--spacing) * 0.5);
}
.py-1 {
  padding-block: var(--spacing);
}
.py-1\\.5 {
  padding-block: calc(var(--spacing) * 1.5);
}
.py-2 {
  padding-block: calc(var(--spacing) * 2);
}
.py-\\[3px\\] {
  padding-block: 3px;
}
.pt-\\[env\\(safe-area-inset-top\\)\\] {
  padding-top: env(safe-area-inset-top);
}
.pr-\\[max\\(0\\.75rem\\,env\\(safe-area-inset-right\\)\\)\\] {
  padding-right: max(0.75rem, env(safe-area-inset-right));
}
.pr-\\[max\\(1rem\\,env\\(safe-area-inset-right\\)\\)\\] {
  padding-right: max(1rem, env(safe-area-inset-right));
}
.pb-1 {
  padding-bottom: var(--spacing);
}
.pb-2 {
  padding-bottom: calc(var(--spacing) * 2);
}
.pb-\\[env\\(safe-area-inset-bottom\\)\\] {
  padding-bottom: env(safe-area-inset-bottom);
}
.pl-4 {
  padding-left: calc(var(--spacing) * 4);
}
.pl-\\[max\\(0\\.75rem\\,env\\(safe-area-inset-left\\)\\)\\] {
  padding-left: max(0.75rem, env(safe-area-inset-left));
}
.pl-\\[max\\(1rem\\,env\\(safe-area-inset-left\\)\\)\\] {
  padding-left: max(1rem, env(safe-area-inset-left));
}
.text-center {
  text-align: center;
}
.text-left {
  text-align: left;
}
.text-right {
  text-align: right;
}
.align-middle {
  vertical-align: middle;
}
.text-2xl {
  font-size: var(--text-2xl);
  line-height: var(--tw-leading, var(--text-2xl--line-height));
}
.text-3xl {
  font-size: var(--text-3xl);
  line-height: var(--tw-leading, var(--text-3xl--line-height));
}
.text-base {
  font-size: var(--text-base);
  line-height: var(--tw-leading, var(--text-base--line-height));
}
.text-lg {
  font-size: var(--text-lg);
  line-height: var(--tw-leading, var(--text-lg--line-height));
}
.text-sm {
  font-size: var(--text-sm);
  line-height: var(--tw-leading, var(--text-sm--line-height));
}
.text-xl {
  font-size: var(--text-xl);
  line-height: var(--tw-leading, var(--text-xl--line-height));
}
.text-xs {
  font-size: var(--text-xs);
  line-height: var(--tw-leading, var(--text-xs--line-height));
}
.text-\\[8px\\] {
  font-size: 8px;
}
.text-\\[9px\\] {
  font-size: 9px;
}
.text-\\[10px\\] {
  font-size: 10px;
}
.text-\\[11px\\] {
  font-size: 11px;
}
.leading-none {
  --tw-leading: 1;
  line-height: 1;
}
.leading-relaxed {
  --tw-leading: var(--leading-relaxed);
  line-height: var(--leading-relaxed);
}
.leading-tight {
  --tw-leading: var(--leading-tight);
  line-height: var(--leading-tight);
}
.tracking-wider {
  --tw-tracking: var(--tracking-wider);
  letter-spacing: var(--tracking-wider);
}
.tracking-widest {
  --tw-tracking: var(--tracking-widest);
  letter-spacing: var(--tracking-widest);
}
.whitespace-nowrap {
  white-space: nowrap;
}
.text-electric-yellow {
  color: var(--color-electric-yellow);
}
.text-hot-pink {
  color: var(--color-hot-pink);
}
.text-ink {
  color: var(--color-ink);
}
.text-paper {
  color: var(--color-paper);
}
.text-paper\\/30 {
  color: color-mix(in srgb, hsl(var(--paper)) 30%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    color: color-mix(in oklab, var(--color-paper) 30%, transparent);
  }
}
.text-paper\\/40 {
  color: color-mix(in srgb, hsl(var(--paper)) 40%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    color: color-mix(in oklab, var(--color-paper) 40%, transparent);
  }
}
.text-paper\\/50 {
  color: color-mix(in srgb, hsl(var(--paper)) 50%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    color: color-mix(in oklab, var(--color-paper) 50%, transparent);
  }
}
.text-paper\\/55 {
  color: color-mix(in srgb, hsl(var(--paper)) 55%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    color: color-mix(in oklab, var(--color-paper) 55%, transparent);
  }
}
.text-paper\\/70 {
  color: color-mix(in srgb, hsl(var(--paper)) 70%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    color: color-mix(in oklab, var(--color-paper) 70%, transparent);
  }
}
.text-paper\\/80 {
  color: color-mix(in srgb, hsl(var(--paper)) 80%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    color: color-mix(in oklab, var(--color-paper) 80%, transparent);
  }
}
.text-paper\\/85 {
  color: color-mix(in srgb, hsl(var(--paper)) 85%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    color: color-mix(in oklab, var(--color-paper) 85%, transparent);
  }
}
.text-paper\\/90 {
  color: color-mix(in srgb, hsl(var(--paper)) 90%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    color: color-mix(in oklab, var(--color-paper) 90%, transparent);
  }
}
.text-white {
  color: var(--color-white);
}
.uppercase {
  text-transform: uppercase;
}
.underline {
  text-decoration-line: underline;
}
.shadow-2xl {
  --tw-shadow: 0 25px 50px -12px var(--tw-shadow-color, rgb(0 0 0 / 0.25));
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
}
.shadow-\\[0_0_0_3px_hsl\\(var\\(--hot-pink\\)\\)\\] {
  --tw-shadow: 0 0 0 3px var(--tw-shadow-color, hsl(var(--hot-pink)));
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
}
.shadow-\\[3px_3px_0_hsl\\(var\\(--hot-pink\\)\\)\\] {
  --tw-shadow: 3px 3px 0 var(--tw-shadow-color, hsl(var(--hot-pink)));
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
}
.shadow-\\[4px_4px_0_hsl\\(var\\(--hot-pink\\)\\)\\] {
  --tw-shadow: 4px 4px 0 var(--tw-shadow-color, hsl(var(--hot-pink)));
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
}
.shadow-\\[5px_5px_0_hsl\\(var\\(--hot-pink\\)\\)\\] {
  --tw-shadow: 5px 5px 0 var(--tw-shadow-color, hsl(var(--hot-pink)));
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
}
.shadow-lg {
  --tw-shadow: 0 10px 15px -3px var(--tw-shadow-color, rgb(0 0 0 / 0.1)), 0 4px 6px -4px var(--tw-shadow-color, rgb(0 0 0 / 0.1));
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
}
.outline {
  outline-style: var(--tw-outline-style);
  outline-width: 1px;
}
.blur {
  --tw-blur: blur(8px);
  filter: var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,);
}
.backdrop-blur-sm {
  --tw-backdrop-blur: blur(var(--blur-sm));
  -webkit-backdrop-filter: var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);
  backdrop-filter: var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);
}
.transition-colors {
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, var(--default-transition-timing-function));
  transition-duration: var(--tw-duration, var(--default-transition-duration));
}
.transition-transform {
  transition-property: transform, translate, scale, rotate;
  transition-timing-function: var(--tw-ease, var(--default-transition-timing-function));
  transition-duration: var(--tw-duration, var(--default-transition-duration));
}
.select-none {
  -webkit-user-select: none;
  user-select: none;
}
@media (hover: hover) {
  .hover\\:translate-x-0\\.5:hover {
    --tw-translate-x: calc(var(--spacing) * 0.5);
    translate: var(--tw-translate-x) var(--tw-translate-y);
  }
  .hover\\:translate-y-0\\.5:hover {
    --tw-translate-y: calc(var(--spacing) * 0.5);
    translate: var(--tw-translate-x) var(--tw-translate-y);
  }
  .hover\\:border-hot-pink:hover {
    border-color: var(--color-hot-pink);
  }
  .hover\\:border-ink:hover {
    border-color: var(--color-ink);
  }
  .hover\\:bg-acid-green:hover {
    background-color: var(--color-acid-green);
  }
  .hover\\:bg-electric-yellow:hover {
    background-color: var(--color-electric-yellow);
  }
  .hover\\:bg-hot-pink:hover {
    background-color: var(--color-hot-pink);
  }
  .hover\\:text-hot-pink:hover {
    color: var(--color-hot-pink);
  }
  .hover\\:text-ink:hover {
    color: var(--color-ink);
  }
  .hover\\:text-paper:hover {
    color: var(--color-paper);
  }
  .hover\\:shadow-\\[2px_2px_0_hsl\\(var\\(--hot-pink\\)\\)\\]:hover {
    --tw-shadow: 2px 2px 0 var(--tw-shadow-color, hsl(var(--hot-pink)));
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  }
}
.active\\:translate-x-0\\.5:active {
  --tw-translate-x: calc(var(--spacing) * 0.5);
  translate: var(--tw-translate-x) var(--tw-translate-y);
}
.active\\:translate-y-0\\.5:active {
  --tw-translate-y: calc(var(--spacing) * 0.5);
  translate: var(--tw-translate-x) var(--tw-translate-y);
}
.active\\:scale-95:active {
  --tw-scale-x: 95%;
  --tw-scale-y: 95%;
  --tw-scale-z: 95%;
  scale: var(--tw-scale-x) var(--tw-scale-y);
}
@media (width >= 600px) {
  .min-\\[600px\\]\\:grid-cols-2 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (width >= 40rem) {
  .sm\\:grid-cols-2 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .sm\\:gap-2 {
    gap: calc(var(--spacing) * 2);
  }
  .sm\\:p-3 {
    padding: calc(var(--spacing) * 3);
  }
  .sm\\:px-4 {
    padding-inline: calc(var(--spacing) * 4);
  }
  .sm\\:py-2 {
    padding-block: calc(var(--spacing) * 2);
  }
  .sm\\:text-2xl {
    font-size: var(--text-2xl);
    line-height: var(--tw-leading, var(--text-2xl--line-height));
  }
  .sm\\:text-3xl {
    font-size: var(--text-3xl);
    line-height: var(--tw-leading, var(--text-3xl--line-height));
  }
  .sm\\:text-lg {
    font-size: var(--text-lg);
    line-height: var(--tw-leading, var(--text-lg--line-height));
  }
  .sm\\:text-sm {
    font-size: var(--text-sm);
    line-height: var(--tw-leading, var(--text-sm--line-height));
  }
  .sm\\:text-xs {
    font-size: var(--text-xs);
    line-height: var(--tw-leading, var(--text-xs--line-height));
  }
}
@media (width >= 48rem) {
  .md\\:grid-cols-2 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .md\\:grid-cols-3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .md\\:p-4 {
    padding: calc(var(--spacing) * 4);
  }
  .md\\:p-6 {
    padding: calc(var(--spacing) * 6);
  }
  .md\\:text-5xl {
    font-size: var(--text-5xl);
    line-height: var(--tw-leading, var(--text-5xl--line-height));
  }
  .md\\:text-sm {
    font-size: var(--text-sm);
    line-height: var(--tw-leading, var(--text-sm--line-height));
  }
  .md\\:text-xl {
    font-size: var(--text-xl);
    line-height: var(--tw-leading, var(--text-xl--line-height));
  }
}
@media (pointer:coarse) {
  .\\[\\@media\\(pointer\\:coarse\\)\\]\\:mx-0 {
    margin-inline: 0px;
  }
  .\\[\\@media\\(pointer\\:coarse\\)\\]\\:block {
    display: block;
  }
  .\\[\\@media\\(pointer\\:coarse\\)\\]\\:aspect-auto {
    aspect-ratio: auto;
  }
  .\\[\\@media\\(pointer\\:coarse\\)\\]\\:h-\\[100dvh\\] {
    height: 100dvh;
  }
  .\\[\\@media\\(pointer\\:coarse\\)\\]\\:max-h-\\[100dvh\\] {
    max-height: 100dvh;
  }
  .\\[\\@media\\(pointer\\:coarse\\)\\]\\:w-\\[100dvw\\] {
    width: 100dvw;
  }
  .\\[\\@media\\(pointer\\:coarse\\)\\]\\:w-screen {
    width: 100vw;
  }
  .\\[\\@media\\(pointer\\:coarse\\)\\]\\:max-w-none {
    max-width: none;
  }
  .\\[\\@media\\(pointer\\:coarse\\)\\]\\:rounded-none {
    border-radius: 0;
  }
  .\\[\\@media\\(pointer\\:coarse\\)\\]\\:border-0 {
    border-style: var(--tw-border-style);
    border-width: 0px;
  }
  .\\[\\@media\\(pointer\\:coarse\\)\\]\\:shadow-none {
    --tw-shadow: 0 0 #0000;
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  }
}
@media (orientation: landscape) {
  @media (pointer:coarse) {
    .landscape\\:\\[\\@media\\(pointer\\:coarse\\)\\]\\:text-xl {
      font-size: var(--text-xl);
      line-height: var(--tw-leading, var(--text-xl--line-height));
    }
  }
}
@media (pointer:coarse) and (orientation:landscape) {
  .\\[\\@media\\(pointer\\:coarse\\)_and_\\(orientation\\:landscape\\)\\]\\:grid {
    display: grid;
  }
  .\\[\\@media\\(pointer\\:coarse\\)_and_\\(orientation\\:landscape\\)\\]\\:hidden {
    display: none;
  }
  .\\[\\@media\\(pointer\\:coarse\\)_and_\\(orientation\\:landscape\\)\\]\\:border-b {
    border-bottom-style: var(--tw-border-style);
    border-bottom-width: 1px;
  }
  .\\[\\@media\\(pointer\\:coarse\\)_and_\\(orientation\\:landscape\\)\\]\\:px-1 {
    padding-inline: var(--spacing);
  }
  .\\[\\@media\\(pointer\\:coarse\\)_and_\\(orientation\\:landscape\\)\\]\\:px-2 {
    padding-inline: calc(var(--spacing) * 2);
  }
  .\\[\\@media\\(pointer\\:coarse\\)_and_\\(orientation\\:landscape\\)\\]\\:py-0\\.5 {
    padding-block: calc(var(--spacing) * 0.5);
  }
  .\\[\\@media\\(pointer\\:coarse\\)_and_\\(orientation\\:landscape\\)\\]\\:text-sm {
    font-size: var(--text-sm);
    line-height: var(--tw-leading, var(--text-sm--line-height));
  }
  .\\[\\@media\\(pointer\\:coarse\\)_and_\\(orientation\\:landscape\\)\\]\\:text-xs {
    font-size: var(--text-xs);
    line-height: var(--tw-leading, var(--text-xs--line-height));
  }
  .\\[\\@media\\(pointer\\:coarse\\)_and_\\(orientation\\:landscape\\)\\]\\:text-\\[10px\\] {
    font-size: 10px;
  }
}
@media (pointer:coarse) and (orientation:portrait) {
  .\\[\\@media\\(pointer\\:coarse\\)_and_\\(orientation\\:portrait\\)\\]\\:flex {
    display: flex;
  }
}
}
@property --tw-translate-x {
syntax: "*";
inherits: false;
initial-value: 0;
}
@property --tw-translate-y {
syntax: "*";
inherits: false;
initial-value: 0;
}
@property --tw-translate-z {
syntax: "*";
inherits: false;
initial-value: 0;
}
@property --tw-rotate-x {
syntax: "*";
inherits: false;
}
@property --tw-rotate-y {
syntax: "*";
inherits: false;
}
@property --tw-rotate-z {
syntax: "*";
inherits: false;
}
@property --tw-skew-x {
syntax: "*";
inherits: false;
}
@property --tw-skew-y {
syntax: "*";
inherits: false;
}
@property --tw-space-y-reverse {
syntax: "*";
inherits: false;
initial-value: 0;
}
@property --tw-border-style {
syntax: "*";
inherits: false;
initial-value: solid;
}
@property --tw-leading {
syntax: "*";
inherits: false;
}
@property --tw-tracking {
syntax: "*";
inherits: false;
}
@property --tw-shadow {
syntax: "*";
inherits: false;
initial-value: 0 0 #0000;
}
@property --tw-shadow-color {
syntax: "*";
inherits: false;
}
@property --tw-shadow-alpha {
syntax: "<percentage>";
inherits: false;
initial-value: 100%;
}
@property --tw-inset-shadow {
syntax: "*";
inherits: false;
initial-value: 0 0 #0000;
}
@property --tw-inset-shadow-color {
syntax: "*";
inherits: false;
}
@property --tw-inset-shadow-alpha {
syntax: "<percentage>";
inherits: false;
initial-value: 100%;
}
@property --tw-ring-color {
syntax: "*";
inherits: false;
}
@property --tw-ring-shadow {
syntax: "*";
inherits: false;
initial-value: 0 0 #0000;
}
@property --tw-inset-ring-color {
syntax: "*";
inherits: false;
}
@property --tw-inset-ring-shadow {
syntax: "*";
inherits: false;
initial-value: 0 0 #0000;
}
@property --tw-ring-inset {
syntax: "*";
inherits: false;
}
@property --tw-ring-offset-width {
syntax: "<length>";
inherits: false;
initial-value: 0px;
}
@property --tw-ring-offset-color {
syntax: "*";
inherits: false;
initial-value: #fff;
}
@property --tw-ring-offset-shadow {
syntax: "*";
inherits: false;
initial-value: 0 0 #0000;
}
@property --tw-outline-style {
syntax: "*";
inherits: false;
initial-value: solid;
}
@property --tw-blur {
syntax: "*";
inherits: false;
}
@property --tw-brightness {
syntax: "*";
inherits: false;
}
@property --tw-contrast {
syntax: "*";
inherits: false;
}
@property --tw-grayscale {
syntax: "*";
inherits: false;
}
@property --tw-hue-rotate {
syntax: "*";
inherits: false;
}
@property --tw-invert {
syntax: "*";
inherits: false;
}
@property --tw-opacity {
syntax: "*";
inherits: false;
}
@property --tw-saturate {
syntax: "*";
inherits: false;
}
@property --tw-sepia {
syntax: "*";
inherits: false;
}
@property --tw-drop-shadow {
syntax: "*";
inherits: false;
}
@property --tw-drop-shadow-color {
syntax: "*";
inherits: false;
}
@property --tw-drop-shadow-alpha {
syntax: "<percentage>";
inherits: false;
initial-value: 100%;
}
@property --tw-drop-shadow-size {
syntax: "*";
inherits: false;
}
@property --tw-backdrop-blur {
syntax: "*";
inherits: false;
}
@property --tw-backdrop-brightness {
syntax: "*";
inherits: false;
}
@property --tw-backdrop-contrast {
syntax: "*";
inherits: false;
}
@property --tw-backdrop-grayscale {
syntax: "*";
inherits: false;
}
@property --tw-backdrop-hue-rotate {
syntax: "*";
inherits: false;
}
@property --tw-backdrop-invert {
syntax: "*";
inherits: false;
}
@property --tw-backdrop-opacity {
syntax: "*";
inherits: false;
}
@property --tw-backdrop-saturate {
syntax: "*";
inherits: false;
}
@property --tw-backdrop-sepia {
syntax: "*";
inherits: false;
}
@property --tw-scale-x {
syntax: "*";
inherits: false;
initial-value: 1;
}
@property --tw-scale-y {
syntax: "*";
inherits: false;
initial-value: 1;
}
@property --tw-scale-z {
syntax: "*";
inherits: false;
initial-value: 1;
}
@layer properties {
@supports ((-webkit-hyphens: none) and (not (margin-trim: inline))) or ((-moz-orient: inline) and (not (color:rgb(from red r g b)))) {
  *, ::before, ::after, ::backdrop {
    --tw-translate-x: 0;
    --tw-translate-y: 0;
    --tw-translate-z: 0;
    --tw-rotate-x: initial;
    --tw-rotate-y: initial;
    --tw-rotate-z: initial;
    --tw-skew-x: initial;
    --tw-skew-y: initial;
    --tw-space-y-reverse: 0;
    --tw-border-style: solid;
    --tw-leading: initial;
    --tw-tracking: initial;
    --tw-shadow: 0 0 #0000;
    --tw-shadow-color: initial;
    --tw-shadow-alpha: 100%;
    --tw-inset-shadow: 0 0 #0000;
    --tw-inset-shadow-color: initial;
    --tw-inset-shadow-alpha: 100%;
    --tw-ring-color: initial;
    --tw-ring-shadow: 0 0 #0000;
    --tw-inset-ring-color: initial;
    --tw-inset-ring-shadow: 0 0 #0000;
    --tw-ring-inset: initial;
    --tw-ring-offset-width: 0px;
    --tw-ring-offset-color: #fff;
    --tw-ring-offset-shadow: 0 0 #0000;
    --tw-outline-style: solid;
    --tw-blur: initial;
    --tw-brightness: initial;
    --tw-contrast: initial;
    --tw-grayscale: initial;
    --tw-hue-rotate: initial;
    --tw-invert: initial;
    --tw-opacity: initial;
    --tw-saturate: initial;
    --tw-sepia: initial;
    --tw-drop-shadow: initial;
    --tw-drop-shadow-color: initial;
    --tw-drop-shadow-alpha: 100%;
    --tw-drop-shadow-size: initial;
    --tw-backdrop-blur: initial;
    --tw-backdrop-brightness: initial;
    --tw-backdrop-contrast: initial;
    --tw-backdrop-grayscale: initial;
    --tw-backdrop-hue-rotate: initial;
    --tw-backdrop-invert: initial;
    --tw-backdrop-opacity: initial;
    --tw-backdrop-saturate: initial;
    --tw-backdrop-sepia: initial;
    --tw-scale-x: 1;
    --tw-scale-y: 1;
    --tw-scale-z: 1;
  }
}
}

.font-display{font-family:'Bangers','Impact',system-ui,sans-serif;letter-spacing:.04em}.font-punk{font-family:'Special Elite','Courier New',monospace}
@media (pointer: coarse) {
.game-page {
  width: 100dvw;
  height: 100dvh;
  min-height: 100dvh;
  max-height: 100dvh;
  overflow: hidden;
}

/* Game shell fills the entire dynamic viewport; the fixed-resolution canvas
   is CSS-scaled with contain behavior so the full board is always visible. */
.game-shell {
  position: fixed;
  inset: 0;
  width: 100dvw;
  height: 100dvh;
  max-width: none;
  max-height: 100dvh;
  margin: 0;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: hsl(var(--night));
}
.game-canvas {
  position: relative !important;
  /* Fill the entire viewport on mobile \u2014 no side gutters. The 16:9 stage
     bitmap is stretched slightly to fill ultrawide phone landscapes. */
  width: 100dvw !important;
  height: 100dvh !important;
  max-width: none !important;
  max-height: none !important;
  display: block;
  image-rendering: pixelated;
  border: 0 !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}
.mobile-controls {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 50;
}
.mobile-controls .joystick-zone {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 50vw;
  pointer-events: auto;
  background: transparent;
  touch-action: none;
}
.mobile-controls .joystick-visual {
  position: absolute;
  pointer-events: none;
  border-radius: 9999px;
  background: hsl(var(--ink) / 0.25);
  border: 2px solid hsl(var(--paper) / 0.5);
  transition: opacity 150ms ease-out;
}
.mobile-controls .joystick-thumb {
  position: absolute;
  width: 44px;
  height: 44px;
  border-radius: 9999px;
  background: hsl(var(--paper) / 0.65);
  border: 2px solid hsl(var(--ink) / 0.7);
}
.mobile-controls .action-buttons {
  position: absolute;
  /* right/bottom/width/height come from inline CONTROLS vars */
  right: calc(env(safe-area-inset-right) + 10px);
  bottom: calc(env(safe-area-inset-bottom) + 10px);
  width: 140px;
  height: 140px;
  /* Container itself never blocks the gameplay \u2014 only the buttons do. */
  pointer-events: none;
}
/* Liquid glass action buttons */
.mobile-controls .glass-btn {
  position: absolute;
  width: var(--btn-size, 50px);
  height: var(--btn-size, 50px);
  opacity: var(--btn-opacity, 0.85);
  border-radius: 9999px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 17px;
  color: hsl(var(--paper));
  text-shadow: 0 1px 2px hsl(var(--ink) / 0.6);
  background:
    radial-gradient(120% 90% at 30% 20%, hsl(var(--paper) / 0.35) 0%, hsl(var(--paper) / 0.08) 35%, hsl(var(--paper) / 0.03) 60%, transparent 80%),
    linear-gradient(160deg, hsl(var(--paper) / 0.10), hsl(var(--ink) / 0.14));
  border: 1px solid hsl(var(--paper) / 0.28);
  box-shadow:
    inset 0 1px 1px hsl(var(--paper) / 0.45),
    inset 0 -8px 14px hsl(var(--ink) / 0.20),
    0 4px 14px hsl(var(--ink) / 0.30);
  backdrop-filter: blur(14px) saturate(160%);
  -webkit-backdrop-filter: blur(14px) saturate(160%);
  overflow: hidden;
  transition: transform 120ms ease-out, box-shadow 120ms ease-out;
  pointer-events: auto;
  touch-action: none;
  user-select: none;
}
.mobile-controls .glass-btn::before {
  /* Top glossy highlight */
  content: "";
  position: absolute;
  top: 4px; left: 10%; right: 10%;
  height: 38%;
  border-radius: 9999px;
  background: linear-gradient(to bottom, hsl(var(--paper) / 0.55), hsl(var(--paper) / 0));
  pointer-events: none;
  filter: blur(0.5px);
}
.mobile-controls .glass-btn::after {
  /* Shimmer band \u2014 hidden until press */
  content: "";
  position: absolute;
  inset: -20%;
  background: linear-gradient(115deg, transparent 35%, hsl(var(--paper) / 0.55) 50%, transparent 65%);
  transform: translateX(-120%);
  opacity: 0;
  pointer-events: none;
}
.mobile-controls .glass-btn:active {
  transform: scale(0.94);
  box-shadow:
    inset 0 1px 1px hsl(var(--paper) / 0.7),
    inset 0 -6px 14px hsl(var(--ink) / 0.35),
    0 2px 8px hsl(var(--ink) / 0.4);
}
.mobile-controls .glass-btn:active::after {
  animation: glass-shimmer 520ms ease-out;
  opacity: 1;
}
@keyframes glass-shimmer {
  0%   { transform: translateX(-120%); opacity: 0.9; }
  100% { transform: translateX(120%);  opacity: 0; }
}
/* Tint per face button */
.mobile-controls .glass-btn.tint-y { background-color: hsl(var(--acid-green) / 0.20); }
.mobile-controls .glass-btn.tint-a { background-color: hsl(var(--electric-yellow) / 0.22); color: hsl(var(--ink)); text-shadow: 0 1px 1px hsl(var(--paper) / 0.5); }
.mobile-controls .glass-btn.tint-x { background-color: hsl(var(--sky-blast) / 0.22); }
.mobile-controls .glass-btn.tint-b { background-color: hsl(var(--hot-pink) / 0.22); }

/* Tablet sizing */
@media (min-width: 768px) {
  .mobile-controls .glass-btn { font-size: 22px; }
}
/* Short landscape: shrink to keep buttons outside the board */
@media (orientation: landscape) and (max-height: 480px) {
  .mobile-controls .glass-btn { font-size: 14px; }
}
.mobile-controls .shoulder-l {
  position: absolute;
  left: max(16px, env(safe-area-inset-left));
  top: calc(19% + 4px); /* just under the health bars so the fighter photos stay visible */
  pointer-events: auto;
}
.mobile-controls .shoulder-r {
  position: absolute;
  right: max(16px, env(safe-area-inset-right));
  top: calc(19% + 4px); /* just under the health bars so the fighter photos stay visible */
  pointer-events: auto;
}
}

/* ===========================================================================
 Fullscreen mode (applies on any device, including mobile Safari)
 ---------------------------------------------------------------------------
 When the wrapper enters native fullscreen, strip all desktop card styling
 and force the canvas to fill the dynamic viewport.
 =========================================================================== */
.game-shell.is-fullscreen,
.game-shell:fullscreen,
.game-shell:-webkit-full-screen {
position: fixed !important;
inset: 0 !important;
width: 100dvw !important;
height: 100dvh !important;
max-width: none !important;
max-height: none !important;
min-width: 0 !important;
min-height: 0 !important;
margin: 0 !important;
padding: 0 !important;
border: 0 !important;
border-radius: 0 !important;
box-shadow: none !important;
transform: none !important;
background: hsl(var(--night));
display: flex;
align-items: center;
justify-content: center;
z-index: 2147483647;
overflow: hidden;
}

.game-shell.is-fullscreen .game-canvas,
.game-shell:fullscreen .game-canvas,
.game-shell:-webkit-full-screen .game-canvas {
position: relative !important;
width: 100dvw !important;
height: 100dvh !important;
max-width: 100dvw !important;
max-height: 100dvh !important;
margin: 0 !important;
border: 0 !important;
border-radius: 0 !important;
box-shadow: none !important;
image-rendering: pixelated;
display: block;
transform: none !important;
}

/* Touch controls always overlay above the canvas, including in fullscreen */
.game-shell .mobile-controls {
position: absolute !important;
inset: 0 !important;
pointer-events: none;
z-index: 100;
}
.game-shell .mobile-controls .joystick-zone,
.game-shell .mobile-controls .action-buttons,
.game-shell .mobile-controls .glass-btn,
.game-shell .mobile-controls .shoulder-l,
.game-shell .mobile-controls .shoulder-r {
pointer-events: auto;
}

/* When the shell is fullscreen, hide outer page chrome */
body:has(.game-shell.is-fullscreen) > *:not(:has(.game-shell.is-fullscreen)),
body:has(.game-shell:fullscreen) > *:not(:has(.game-shell:fullscreen)) {
/* keep only the fullscreen subtree visible \u2014 siblings stay but overlay covers them */
}

/* Arcade map on a short landscape phone: the map on the left, the NEXT line, hint and buttons stacked on the right.
   The stacked layout put FIGHT and QUIT below a 390px-tall screen. The board's width follows its height. */
@media (orientation: landscape) and (max-height: 500px) {
  .arcade-map {
    display: grid !important;
    grid-template-columns: minmax(0, 1fr) 200px;
    grid-template-areas: "head head" "banner banner" "board info" "board buttons";
    align-content: start;
    column-gap: 12px;
    row-gap: 8px;
    padding: 8px;
  }
  .arcade-map-head { grid-area: head; }
  .arcade-map-banner { grid-area: banner; }
  .arcade-map-board { grid-area: board; justify-self: center; width: min(100%, calc((100dvh - 130px) * 16 / 9)); }
  .arcade-map-info { grid-area: info; }
  .arcade-map-buttons { grid-area: buttons; flex-direction: column; align-items: stretch; gap: 8px; }
}

/* the arcade ending: the screen fades to black after the boss, then the victory scene fades up from black */
@keyframes mpr-fade-to-black { from { opacity: 0; } to { opacity: 1; } }
@keyframes mpr-fade-from-black { from { opacity: 1; } to { opacity: 0; } }
`;
