import type { ManualProjectConfig, ManualTheme, ThemePalette } from '@config/site';

/**
 * Turns the `theme` of every plugin into CSS. The colors of a page hang on `<html data-plugin="id">`;
 * the accent also works on any element inside a neutral page, such as a card in the plugin list.
 * Everything else that a theme changes is in `src/styles/plugin.css`.
 */

/** `data-accent` of a page or card that takes its accent from the theme of its plugin. */
export const PLUGIN_ACCENT = 'plugin';

const CONTROLS = { pill: 999, soft: 8, sharp: 2 } as const;

function surfaces(palette: ThemePalette): string {
  const line = (percent: number) => `color-mix(in srgb, ${palette.line} ${percent}%, transparent)`;
  return Object.entries({
    '--bg-canvas': palette.canvas,
    '--panel': palette.panel,
    '--bg-surface': palette.surface,
    '--bg-elevated': palette.elevated,
    '--bg-inset': palette.inset,
    '--bg-rail': palette.inset,
    '--code-bg': `color-mix(in srgb, ${palette.inset} 78%, ${palette.surface})`,
    '--code-header-bg': palette.elevated,
    '--text-primary': palette.text,
    '--text-secondary': palette.textSecondary,
    '--text-muted': palette.textMuted,
    '--border-subtle': line(9),
    '--border-default': line(15),
    '--border-strong': line(28),
    '--veil': `${Math.round(palette.veil * 100)}%`,
  })
    .map(([name, value]) => `${name}:${value}`)
    .join(';');
}

const accent = (palette: ThemePalette) =>
  `--accent:${palette.accent};--accent-hover:${palette.accentHover};--accent-text:${palette.accentText};--accent-ink:${palette.accentInk}`;

function shapes({ shape }: ManualTheme): string {
  const { panel, card, controls } = shape;
  const rem = (px: number) => (px >= 999 ? '999px' : `${px / 16}rem`);
  return [
    `--panel-radius:${rem(panel)}`,
    `--radius-lg:${rem(panel)}`,
    `--radius-md:${rem(card)}`,
    `--card-corner:${rem(card)}`,
    `--control-radius:${rem(CONTROLS[controls])}`,
  ].join(';');
}

export function getThemeCss(manuals: ManualProjectConfig[]): string {
  return manuals
    .flatMap(({ id, theme }) => {
      if (!theme) return [];
      const page = `html[data-plugin='${id}']`;
      const own = `[data-plugin='${id}'][data-accent='${PLUGIN_ACCENT}']`;
      return [
        `${page}{${shapes(theme)}}`,
        `${page}[data-theme='dark']{${surfaces(theme.dark)}}`,
        `${page}[data-theme='light']{${surfaces(theme.light)}}`,
        `${own}{${accent(theme.dark)}}`,
        `[data-theme='light']${own},[data-theme='light'] ${own}{${accent(theme.light)}}`,
      ];
    })
    .join('\n');
}
