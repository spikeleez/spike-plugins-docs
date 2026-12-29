/**
 * Smooth wheel scroll (Lenis), and an elastic edge: going on past the top or the end of a page
 * stretches it a little, and it comes back by itself. For a mouse or a trackpad only: touch screens
 * have their own.
 */
import Lenis from 'lenis';

/** Farthest the page moves, in px, and how much wheel it takes to get there */
const REACH = 130;
const RESISTANCE = 420;
/** Time constants in ms: how fast the page follows the wheel, and how fast it lets go */
const FOLLOW = 70;
const RELEASE = 190;

/** The panels at the sides scroll by themselves, but only when they have something to scroll */
const holdsWheel = (node: Element) =>
  node.matches('[data-lenis-prevent]') ||
  (node.matches('.docs-sidebar, .inspector') && node.scrollHeight > node.clientHeight + 1);
const dialogOpen = () => document.querySelector('dialog[open]') !== null;

const lenis = new Lenis({
  autoRaf: true,
  lerp: 0.1,
  anchors: true,
  // Dialogs scroll natively, and the page behind them stays put
  prevent: (node) => dialogOpen() || holdsWheel(node),
});

const page = document.querySelector<HTMLElement>('[data-elastic]');
/** Wheel travel past the edge: positive at the top, negative at the end */
let pull = 0;
let shown = 0;
let last = 0;
let running = false;

function frame(now: number) {
  const delta = Math.min(now - last, 50);
  last = now;
  pull *= Math.exp(-delta / RELEASE);
  const target = Math.sign(pull) * REACH * (1 - Math.exp(-Math.abs(pull) / RESISTANCE));
  shown += (target - shown) * (1 - Math.exp(-delta / FOLLOW));
  running = Math.abs(pull) > 0.5 || Math.abs(shown) > 0.2;
  if (!running) pull = shown = 0;
  page!.style.transform = running ? `translate3d(0, ${shown.toFixed(2)}px, 0)` : '';
  if (running) requestAnimationFrame(frame);
}

lenis.on('virtual-scroll', ({ deltaX, deltaY, event }) => {
  if (!page || event.type !== 'wheel' || event.ctrlKey || Math.abs(deltaX) >= Math.abs(deltaY)) return;
  if (dialogOpen() || event.composedPath().some((node) => node instanceof Element && holdsWheel(node))) return;

  const { limit, targetScroll, animatedScroll } = lenis;
  // Close enough: the last pixels of the smooth scroll and the stretch become one movement
  const top = deltaY < 0 && targetScroll <= 1 && animatedScroll < 60;
  const end = deltaY > 0 && targetScroll >= limit - 1 && animatedScroll > limit - 60;
  if (!top && !end) {
    pull = 0;
    return;
  }
  if (Math.sign(pull) === Math.sign(deltaY)) pull = 0;
  pull -= deltaY;
  if (running) return;
  running = true;
  last = performance.now();
  requestAnimationFrame(frame);
});
