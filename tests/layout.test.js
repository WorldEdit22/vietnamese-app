import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Layout rules that iOS behaviour depends on but no test can render.
const css = readFileSync(new URL('../css/app.css', import.meta.url), 'utf8');

// The declarations of the rule whose selector starts a line, e.g. rule(css, 'main').
function rule(text, selector) {
  const quoted = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = text.match(new RegExp(`^${quoted} \\{([^}]*)\\}`, 'm'));
  assert.ok(m, `no rule for ${selector}`);
  return m[1];
}

// A closing quote must be followed by a space, ">" or "/", never straight by the next attribute.
test('index.html has a space between every two attributes', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/<!--[\s\S]*?-->|<script[\s\S]*?<\/script>|<svg[\s\S]*?<\/svg>/g, ' ');
  const bad = [...html.matchAll(/="[^"]*"[^\s>/]/g)].map((m) => m[0]);
  assert.deepEqual(bad, []);
});

// iOS draws the page's scroll line over the whole screen. With only main scrolling,
// it stays between the bars (and a window's text box keeps its caret: WebKit 300690).
test('the page is a column that does not scroll; only main scrolls', () => {
  const body = rule(css, 'body');
  for (const d of ['display: flex', 'flex-direction: column', 'overflow: hidden', 'height: 100dvh']) assert.ok(body.includes(d), d);
  const main = rule(css, 'main');
  for (const d of ['flex: 1', 'min-height: 0', 'overflow-y: auto']) assert.ok(main.includes(d), d);
});

test('the book window has the same window styles as the others', () => {
  assert.ok(/dialog#sheet, dialog#translator, dialog#book, dialog#help \{/.test(css), 'the window rule names #book');
  assert.ok(/dialog#book::backdrop/.test(css), 'the backdrop rule names #book');
});

test('the help window has the same window styles as the others', () => {
  assert.ok(/dialog#sheet, dialog#translator, dialog#book, dialog#help \{/.test(css), 'the window rule names #help');
  assert.ok(/dialog#help::backdrop/.test(css), 'the backdrop rule names #help');
  assert.ok(/dialog#help\[open\]/.test(css), 'the open animation names #help');
});

test('the progress text gives way, so the top row never pushes the gear off screen', () => {
  const p = rule(css, '.progress');
  for (const d of ['min-width: 0', 'overflow: hidden', 'text-overflow: ellipsis']) assert.ok(p.includes(d), d);
});

test('the page itself never rubber-bands, also when a drag starts on a bar', () => {
  assert.ok(rule(css, 'html').includes('overscroll-behavior: none'));
});

test('practice hides the search row; the answer colours have light and dark values', () => {
  assert.ok(rule(css, '.search-row[hidden]').includes('display: none'), '.search-row sets display, so hidden needs its own rule');
  for (const token of ['--forgot', '--hard', '--easy', '--on-grade']) assert.equal(css.split(`${token}: #`).length - 1, 2, token);
});

// The Browse/Practice switch must not move when toggling: it comes first (the search row,
// shown only in Browse, sits below it), and the sort menu and the direction button beside it
// take the same width, so the switch keeps its size.
test('the mode switch stays put when toggling', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.indexOf('id="mode"') < html.indexOf('class="search-row"'), 'the switch comes before the search row');
  for (const sel of ['select#sort', '.dir-btn']) assert.ok(rule(css, sel).includes('flex: 0 0 42%'), sel);
});

test('the Show answer button is large; the topic icon sits in the card corner', () => {
  const show = rule(css, '.pc-show');
  for (const d of ['min-height: 52px', 'font-size: 18px']) assert.ok(show.includes(d), d);
  assert.ok(rule(css, '.pc-icon').includes('position: absolute'));
});

test("Practice hides the tab bar, and the list then clears the phone's bottom edge", () => {
  assert.ok(rule(css, '.tabs[hidden]').includes('display: none'), '.tabs sets display, so hidden needs its own rule');
  assert.ok(rule(css, 'body:has(.tabs[hidden]) main').includes('padding-bottom: calc(16px + env(safe-area-inset-bottom))'));
});

test('the bars sit outside the scrolling area', () => {
  assert.ok(!rule(css, '.tabs').includes('position: fixed'));
  assert.ok(!rule(css, '.top').includes('position: sticky'));
});

// ---------- colours ----------

// The custom properties of the light :root block and of the dark one.
function palette(text) {
  const vars = (block) => Object.fromEntries([...block.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim().toLowerCase()]));
  const light = text.match(/^:root \{([^}]*)\}/m);
  const dark = text.match(/@media \(prefers-color-scheme: dark\) \{\s*:root \{([^}]*)\}/);
  assert.ok(light && dark, 'a light and a dark :root block');
  return { light: vars(light[1]), dark: vars(dark[1]) };
}
const stops = (gradient) => gradient.match(/#[0-9a-f]{6}/g) || [];

// The app's colour comes from its icon: the manifest, index.html, the icon and the bars agree.
test('the bars and the accent wear the theme colour of the manifest, index.html and the icon', () => {
  const manifest = JSON.parse(readFileSync(new URL('../manifest.webmanifest', import.meta.url), 'utf8'));
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const svg = readFileSync(new URL('../icons/icon.svg', import.meta.url), 'utf8').toLowerCase();
  const meta = (scheme) => {
    const m = html.match(new RegExp(`<meta name="theme-color" content="(#[0-9a-fA-F]{6})" media="\\(prefers-color-scheme: ${scheme}\\)">`));
    assert.ok(m, `a ${scheme} theme-color in index.html`);
    return m[1].toLowerCase();
  };
  const theme = manifest.theme_color.toLowerCase();
  const { light, dark } = palette(css);
  assert.equal(meta('light'), theme, 'index.html and the manifest');
  assert.ok(svg.includes(`fill="${theme}"`), 'the icon is drawn on the theme colour');
  assert.equal(stops(light['--bar'])[0], theme, 'the light bars start at the theme colour, under the status bar');
  assert.equal(light['--accent'], theme, 'the light accent');
  assert.equal(stops(dark['--bar'])[0], meta('dark'), 'the dark bars start at the dark theme colour');
  assert.equal(light['--bg'], manifest.background_color.toLowerCase(), 'the splash screen has the page colour');
});

// WCAG 2 contrast. An rgba colour is laid over the background first.
const rgbOf = (c) => {
  const h = c.match(/^#([0-9a-f]{6})$/);
  if (h) return { rgb: [0, 2, 4].map((i) => parseInt(h[1].slice(i, i + 2), 16)), a: 1 };
  const m = c.match(/^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/);
  assert.ok(m, `a colour: ${c}`);
  return { rgb: [m[1], m[2], m[3]].map(Number), a: Number(m[4]) };
};
const luminance = (rgb) => {
  const lin = (v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
};
const contrast = (fg, bg) => {
  const back = rgbOf(bg).rgb;
  const front = rgbOf(fg);
  const seen = front.rgb.map((v, i) => v * front.a + back[i] * (1 - front.a));
  const [hi, lo] = [luminance(seen), luminance(back)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
// A see-through colour laid over another, as #rrggbb.
const over = (top, bottom) => {
  const t = rgbOf(top);
  const b = rgbOf(bottom).rgb;
  return `#${t.rgb.map((v, i) => Math.round(v * t.a + b[i] * (1 - t.a)).toString(16).padStart(2, '0')).join('')}`;
};

// The bars' glass buttons (.icon-btn: Rensa, the translator, the gear) count as text on the bars.
test('text on the bars and their buttons, the main buttons, the selected chips and in the accent colours reaches AA (4.5:1), light and dark', () => {
  assert.equal(contrast('#ffffff', '#000000').toFixed(0), '21');
  assert.ok(Math.abs(contrast('#ffffff', '#0f766e') - 5.47) < 0.01);
  assert.equal(over('rgba(255, 255, 255, 0.5)', '#000000'), '#808080');
  const bad = [];
  for (const [mode, v] of Object.entries(palette(css))) {
    const pairs = [
      ...stops(v['--bar']).flatMap((bg) => [['--on-bar', bg], ['--on-bar-soft', bg], ['--on-bar', over(v['--glass'], bg)]]),
      ...stops(v['--grad']).flatMap((bg) => [['--on-grad', bg]]),
      ['--sel-fg', v['--sel-bg']],
      ...['--accent', '--hl'].flatMap((fg) => [[fg, v['--card']], [fg, v['--bg']]]),
    ];
    for (const [fg, bg] of pairs) {
      const r = contrast(v[fg], bg);
      if (r < 4.5) bad.push(`${mode}: ${fg} ${v[fg]} on ${bg}: ${r.toFixed(2)}`);
    }
  }
  assert.deepEqual(bad, []);
});
