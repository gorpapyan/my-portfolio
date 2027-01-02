import { readFileSync, writeFileSync } from 'node:fs';

const styles = new URL('../src/styles/', import.meta.url);
const tokens = JSON.parse(readFileSync(new URL('fresh-lime.json', styles), 'utf8'));
const output = new URL('fresh-lime.css', styles);
const rem = pixels => pixels / 16 + 'rem';
const ref = key => `var(--${key})`;
const channels = hex => hex.slice(1).match(/../g).map(byte => parseInt(byte, 16)).join(' ');
const fixed = new Set(['page-max', 'reader-max', 'modal-max', 'toast-max', 'focus-offset', 'focus-width']);

function tier(index) {
  const layout = tokens.tiers[index];
  const values = {
    'grid-columns': layout.columns,
    'grid-gap': rem(layout.gap),
    'page-inset': layout.edge + 'px',
    'section-space': rem(layout.section),
    'panel-pad': rem(layout.pad),
    'header-height': rem(layout.header),
    'row-min': rem(layout.row),
  };
  for (const [name, role] of Object.entries(tokens.type)) {
    values[`type-${name}-size`] = rem(role.size[index]);
    values[`type-${name}-leading`] = Number((role.line[index] / role.size[index]).toFixed(6));
  }
  return values;
}

function block(values, query) {
  const indent = query ? '  ' : '';
  const rules = Object.entries(values).map(([name, value]) =>
    `${indent}  --${name}: ${value};`).join('\n');
  const scope = `${indent}[data-fl] {\n${rules}\n${indent}}`;
  return query ? `@media (${query}) {\n${scope}\n}` : scope;
}

function render() {
  const values = {};
  for (const [name, hex] of Object.entries(tokens.palette)) {
    values['fl-' + name] = hex;
    values['color-' + name] = ref('fl-' + name);
  }
  // Tailwind's rgb(var(--accent) / alpha) needs channels, unlike semantic colors.
  for (const [alias, name] of Object.entries(tokens.aliases)) {
    values[alias] = tokens.channels.includes(alias) ? channels(tokens.palette[name]) : ref('color-' + name);
  }
  for (const step of tokens.spacing) values['space-' + step] = rem(step);
  for (const [name, value] of Object.entries(tokens.radii)) values['radius-' + name] = rem(value);
  for (const [name, value] of Object.entries(tokens.dimensions)) {
    values[name] = fixed.has(name) ? value + 'px' : rem(value);
  }
  values.measure = tokens.measure;
  values['motion-fast'] = tokens.motion.fast + 'ms';
  values['motion-regular'] = tokens.motion.regular + 'ms';
  values.ease = tokens.motion.easing;
  for (const [name, family] of Object.entries(tokens.fonts)) values['font-' + name] = family;
  for (const [name, role] of Object.entries(tokens.type)) {
    values[`type-${name}-family`] = ref('font-' + role.family);
    values[`type-${name}-weight`] = role.weight;
    values[`type-${name}-tracking`] = role.trackingEm + 'em';
  }
  for (const [name, key] of Object.entries(tokens.components)) values[name] = ref(key);
  values.ring = 'var(--focus-width) solid var(--focus-color)';
  return [
    '/* Generated from fresh-lime.json. Run node scripts/fresh-lime.mjs to update. */',
    block({ ...values, ...tier(0) }),
    block(tier(1), 'max-width: ' + tokens.breakpoints.tabletMax + 'px'),
    block(tier(2), 'max-width: ' + tokens.breakpoints.mobileMax + 'px'),
    block({
      'motion-fast': tokens.motion.reduced + 'ms',
      'motion-regular': tokens.motion.reduced + 'ms',
    }, 'prefers-reduced-motion: reduce'),
    block({
      'focus-color': 'Highlight', 'input-border': 'CanvasText',
      'button-fill': 'ButtonFace', 'button-label': 'ButtonText', 'disabled-text': 'GrayText',
    }, 'forced-colors: active'),
  ].join('\n\n') + '\n';
}

if (process.argv.includes('--check')) {
  if (readFileSync(output, 'utf8') !== render()) {
    throw new Error('Fresh Lime CSS is out of date. Run node scripts/fresh-lime.mjs.');
  }
} else {
  writeFileSync(output, render());
}
