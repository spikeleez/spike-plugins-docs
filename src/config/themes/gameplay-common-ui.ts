import type { ManualTheme } from '../types.ts';

/**
 * Look of Gameplay Common UI, taken from the plugin itself:
 * - colors from the themes of its example content (accent #FFC24A on dark violet) and, in light mode, from its
 *   light theme: white panels over a pale lilac
 * - shapes from its example widgets: 16px dialogs, 12px cards, rounded controls
 * - the scene is a background of the example content; the light sits on the opening of the cave, in image coordinates
 */
export const gameplayCommonUI: ManualTheme = {
  dark: {
    canvas: '#0d0b13',
    panel: 'rgb(18 16 25 / 0.96)',
    surface: '#17141f',
    elevated: '#262235',
    inset: '#09080d',
    text: '#f2f4f8',
    textSecondary: '#bab5cc',
    textMuted: '#9690ab',
    line: '#d8d2ff',
    accent: '#ffc24a',
    accentHover: '#ffd27a',
    accentText: '#ffc24a',
    accentInk: '#0e1116',
    veil: 0.62,
  },
  light: {
    canvas: '#dad6e6',
    panel: 'rgb(255 255 255 / 0.97)',
    surface: '#ffffff',
    elevated: '#eeebf5',
    inset: '#e4e0ee',
    text: '#0e1116',
    textSecondary: '#453f58',
    textMuted: '#5f5875',
    line: '#2a2140',
    accent: '#9c5a00',
    accentHover: '#834b00',
    accentText: '#6b3d00',
    accentInk: '#ffffff',
    veil: 0.8,
  },
  shape: { panel: 16, card: 12, controls: 'pill' },
  titles: 'caps',
  scene: {
    image: '/media/gameplay-common-ui/scene.webp',
    size: [2560, 1440],
    focus: [0.68, 0.4],
    strength: 0.42,
    quiet: 0.6,
    lights: [
      { kind: 'glow', at: [1700, 330], radius: 420, color: '#ffcf8a' },
      { kind: 'glow', at: [2140, 520], radius: 260, color: '#ff9d4a' },
    ],
    particles: [
      { kind: 'dust', count: 54, colors: ['#ffe9c4', '#d9c8ff'] },
      { kind: 'embers', count: 14, colors: ['#ffc24a', '#ff9d4a'], from: [[1700, 1000], [2300, 1180], [1300, 1080]] },
    ],
  },
};
