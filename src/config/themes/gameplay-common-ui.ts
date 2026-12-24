import type { ManualTheme } from '../types.ts';

/**
 * Look of Gameplay Common UI, taken from the plugin itself:
 * - colors from its default theme (accent #FFC24A, background #0E1116, surface #1A1F27) and, in light
 *   mode, from its light theme: white panels over a pale fog
 * - shapes from its example widgets: 16px dialogs, 12px cards, pill-shaped controls, black glass panels
 * - the scene is the demo level of its captures; the lights sit on the real ones, in image coordinates
 */
const WHITE = '#e6eeff';
const AMBER = '#ffb454';

export const gameplayCommonUI: ManualTheme = {
  dark: {
    canvas: '#080a11',
    panel: 'rgb(10 13 20 / 0.96)',
    surface: '#0f131b',
    elevated: '#1a1f27',
    inset: '#05070b',
    text: '#f2f4f8',
    textSecondary: '#aab3c3',
    textMuted: '#8791a3',
    line: '#c9d6ff',
    accent: '#ffc24a',
    accentHover: '#ffd27a',
    accentText: '#ffc24a',
    accentInk: '#0e1116',
    veil: 0.62,
  },
  light: {
    canvas: '#d3d8e1',
    panel: 'rgb(255 255 255 / 0.97)',
    surface: '#ffffff',
    elevated: '#e9ecf2',
    inset: '#dfe3ea',
    text: '#0e1116',
    textSecondary: '#3c4554',
    textMuted: '#566071',
    line: '#1a2540',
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
    focus: [0.5, 0.42],
    strength: 0.42,
    quiet: 0.6,
    lights: [
      { kind: 'strip', from: [464, 955], to: [479, 321], color: WHITE, width: 8 },
      { kind: 'strip', from: [783, 860], to: [792, 235], color: WHITE, width: 6 },
      { kind: 'strip', from: [909, 858], to: [914, 462], color: WHITE, width: 5 },
      { kind: 'strip', from: [998, 852], to: [1000, 567], color: AMBER, width: 5 },
      { kind: 'strip', from: [1059, 833], to: [1061, 536], color: WHITE, width: 3 },
      { kind: 'strip', from: [1146, 836], to: [1146, 706], color: AMBER, width: 3 },
      { kind: 'strip', from: [1475, 828], to: [1473, 607], color: WHITE, width: 3 },
      { kind: 'strip', from: [1527, 850], to: [1526, 642], color: WHITE, width: 3 },
      { kind: 'strip', from: [1577, 864], to: [1574, 639], color: AMBER, width: 4 },
      { kind: 'strip', from: [1684, 852], to: [1679, 421], color: WHITE, width: 5 },
      { kind: 'strip', from: [1804, 865], to: [1796, 262], color: WHITE, width: 6 },
      { kind: 'strip', from: [2043, 901], to: [2023, 0], color: WHITE, width: 9 },
      { kind: 'ring', at: [1300, 692], radius: 138, color: WHITE, width: 6 },
      { kind: 'glow', at: [756, 1180], radius: 210, color: '#ff8a2a' },
      { kind: 'glow', at: [570, 900], radius: 190, color: '#c25a18' },
    ],
    particles: [
      { kind: 'dust', count: 54, colors: ['#dbe6ff', '#9fb4dd'] },
      { kind: 'embers', count: 26, colors: ['#ffc24a', '#ff8a2a'], from: [[756, 1180], [570, 960], [1470, 905]] },
    ],
  },
};
