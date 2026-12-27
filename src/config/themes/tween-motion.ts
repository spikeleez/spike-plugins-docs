import type { ManualTheme } from '../types.ts';

/**
 * Look of Tween Motion, taken from the plugin itself:
 * - the warm dark grays, the bone text and the panels are the colors of its examples (TweenMotionExampleStyle.h)
 * - the blue is the curve of its icon (#3D97FF to #7CBCFF)
 * - corners of its example panels: 10px cards, 6px controls
 * - the scene is the sky of the example title screen; the light sits on the moon, in image coordinates
 */
export const tweenMotion: ManualTheme = {
  dark: {
    canvas: '#141311',
    panel: 'rgb(27 25 23 / 0.96)',
    surface: '#1f1d1a',
    elevated: '#302d29',
    inset: '#0f0e0d',
    text: '#f1eee6',
    textSecondary: '#c4bdae',
    textMuted: '#a39c8d',
    line: '#e8e4da',
    accent: '#5aa6ff',
    accentHover: '#7cbcff',
    accentText: '#7cbcff',
    accentInk: '#0b1420',
    veil: 0.6,
  },
  light: {
    canvas: '#e4dfd4',
    panel: 'rgb(252 250 246 / 0.97)',
    surface: '#fffdf9',
    elevated: '#f1ede4',
    inset: '#e9e4d9',
    text: '#191714',
    textSecondary: '#4a443a',
    textMuted: '#625b4e',
    line: '#2e2b27',
    accent: '#1261b8',
    accentHover: '#0e509a',
    accentText: '#0f56a5',
    accentInk: '#ffffff',
    veil: 0.82,
  },
  shape: { panel: 14, card: 10, controls: 'soft' },
  scene: {
    image: '/media/tween-motion/scene.webp',
    size: [2560, 1440],
    focus: [0.71, 0.32],
    strength: 0.4,
    quiet: 0.6,
    lights: [
      { kind: 'glow', at: [1824, 453], radius: 460, color: '#e8e4da' },
      { kind: 'glow', at: [1824, 453], radius: 760, color: '#5aa6ff' },
    ],
    particles: [{ kind: 'dust', count: 46, colors: ['#f1eee6', '#9cc9ff'] }],
  },
};
