// Theme tokens and WCAG contrast math. Plain JS so both Astro and scripts/check.mjs use the same code.
import themes from '../themes.json' with { type: 'json' };

export const themeNames = Object.keys(themes);

const hexRe = /^#[0-9a-f]{6}$/i;

function rgb(hex) {
  if (!hexRe.test(hex)) throw new Error(`Colour "${hex}" must be a 6 digit hex like #0F5FCC`);
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

function luminance(hex) {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.x contrast ratio between two hex colours, rounded to 2 decimals. */
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
}

/** Mix colour a toward colour b by t (0..1). */
function mix(a, b, t) {
  const [x, y] = [rgb(a), rgb(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

/**
 * Resolve a theme preset plus an optional brand accent into final colour tokens,
 * and list every text/background pair with its contrast ratio.
 * @param {string} name theme key from themes.json
 * @param {string} [accentOverride] optional brand colour, 6 digit hex
 */
export function resolveTheme(name, accentOverride) {
  const preset = themes[name];
  if (!preset) throw new Error(`Unknown theme "${name}". Pick one of: ${themeNames.join(', ')}`);
  const c = { ...preset.colors };
  if (accentOverride) c.accent = accentOverride;

  // Text on the accent fill: white or the theme ink, whichever reads better.
  c['on-accent'] = contrast('#FFFFFF', c.accent) >= contrast(c.ink, c.accent) ? '#FFFFFF' : c.ink;

  // Link colour: the theme's own unless the accent was overridden; darken the accent until it passes 4.5:1.
  const backgrounds = [c.bg, c.surface, c['surface-2']];
  const passes = (col) => backgrounds.every((bg) => contrast(col, bg) >= 4.5);
  if (preset.colors.link && !accentOverride) c.link = preset.colors.link;
  else {
    c.link = c.accent;
    for (let t = 0.1; !passes(c.link) && t <= 1; t += 0.1) c.link = mix(c.accent, c.ink, t);
  }

  const checks = [];
  const pair = (fg, bg, min, note) => checks.push({ fg, bg, ratio: contrast(c[fg], c[bg]), min, note });
  for (const bg of ['bg', 'surface', 'surface-2']) {
    pair('ink', bg, 4.5, 'body text');
    pair('muted', bg, 4.5, 'secondary text');
    pair('link', bg, 4.5, 'links');
  }
  pair('on-accent', 'accent', 4.5, 'button text');
  pair('on-inverse', 'inverse', 4.5, 'text in dark sections');
  pair('ink', 'bg', 3, 'focus ring');
  for (const ch of checks) ch.pass = ch.ratio >= ch.min;

  return { name, colors: c, type: preset.type, shape: preset.shape, checks };
}

/** CSS custom properties for :root. */
export function themeCss(theme) {
  const vars = { ...theme.colors, ...theme.type, ...theme.shape };
  return ':root{' + Object.entries(vars).map(([k, v]) => `--${k}:${v}`).join(';') + '}';
}
