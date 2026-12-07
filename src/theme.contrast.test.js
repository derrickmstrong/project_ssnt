import { describe, test, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

// WCAG 2.x contrast checks for every color pairing the site uses.
// Text needs 4.5:1 (3:1 for large text); UI boundaries and focus rings need 3:1.

const css = fs.readFileSync(path.resolve(import.meta.dirname, 'index.css'), 'utf8');
const root = css.match(/:root\s*\{([\s\S]*?)\n\}/)[1];
const token = (name) => {
  const m = root.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`token --${name} must be a #rrggbb value`);
  return m[1];
};

const toRgb = (x) =>
  typeof x === 'string' ? [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)) : x;
// Paint `fg` at `alpha` over `bg`, like the browser does.
const over = (fg, alpha, bg) => {
  const [f, b] = [toRgb(fg), toRgb(bg)];
  return f.map((c, i) => Math.round(c * alpha + b[i] * (1 - alpha)));
};
const channel = (v) => {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const lum = (rgb) => 0.2126 * channel(rgb[0]) + 0.7152 * channel(rgb[1]) + 0.0722 * channel(rgb[2]);
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const c = (hex) => toRgb(hex);

const bg = token('background');
const fg = token('foreground');
const card = token('card');
const primary = token('primary');
const primaryFg = token('primary-foreground');
const secondary = token('secondary');
const secondaryFg = token('secondary-foreground');
const muted = token('muted');
const mutedFg = token('muted-foreground');
const accent = token('accent');
const accentFg = token('accent-foreground');
const destructive = token('destructive');
const ring = token('ring');
const input = token('input');
const creamy = '#fffef0';
const brownie = '#2a1a10';

describe('text contrast (4.5:1)', () => {
  const text = [
    ['body text on page', c(fg), c(bg)],
    ['card text on card', c(token('card-foreground')), c(card)],
    ['primary button label', c(primaryFg), c(primary)],
    ['primary button label (hover, 80%)', c(primaryFg), over(primary, 0.8, bg)],
    ['primary button label (hover, on card)', c(primaryFg), over(primary, 0.8, card)],
    ['secondary button / announcement bar', c(secondaryFg), c(secondary)],
    ['announcement bar (hover, 80%)', c(secondaryFg), over(secondary, 0.8, bg)],
    ['accent text', c(accentFg), c(accent)],
    ['muted text on page', c(mutedFg), c(bg)],
    ['muted text on card', c(mutedFg), c(card)],
    ['muted text on muted band', c(mutedFg), c(muted)],
    ['muted text on footer (muted at 60%)', c(mutedFg), over(muted, 0.6, bg)],
    ['nav link (foreground at 75%) on header', over(fg, 0.75, bg), over(bg, 0.9, bg)],
    ['nav link on its hover/active chip', over(fg, 0.75, muted), c(muted)],
    ['footer link (foreground at 75%)', over(fg, 0.75, over(muted, 0.6, bg)), over(muted, 0.6, bg)],
    ['footer link text vs footer', c(fg), over(muted, 0.6, bg)],
    ['error text', c(destructive), c(bg)],
    ['error text on card', c(destructive), c(card)],
  ];
  test.each(text)('%s', (_name, a, b) => {
    expect(ratio(a, b)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('hero text over photos', () => {
  // Worst case: a pure white photo pixel under the darkest/lightest part of the
  // scrim where text sits. Scrim is brownie at the opacities used in Hero.jsx.
  test.each([
    ['heading (large text, 3:1) at 60% scrim', 0.6, 3],
    ['buttons and small text at 75% scrim', 0.75, 4.5],
  ])('%s', (_name, alpha, min) => {
    const photo = over(brownie, alpha, '#ffffff');
    expect(ratio(c(creamy), photo)).toBeGreaterThanOrEqual(min);
  });
});

// Note: the brand pink button fill against the cream page is only ~2.8:1. That is
// fine under WCAG 1.4.11 because the button is identified by its text label
// (5.9:1 above), not by its edge. Form fields have no label inside, so their
// borders are held to 3:1 below.
describe('UI components (3:1)', () => {
  const ui = [
    ['focus ring on page', c(ring), c(bg)],
    ['focus ring on card', c(ring), c(card)],
    ['focus ring on primary button', c(ring), c(primary)],
    ['form field border on page', c(input), c(bg)],
    ['form field border on card', c(input), c(card)],
  ];
  test.each(ui)('%s', (_name, a, b) => {
    expect(ratio(a, b)).toBeGreaterThanOrEqual(3);
  });
});
