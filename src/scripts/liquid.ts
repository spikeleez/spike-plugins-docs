/**
 * The selection of the docs menu behaves like a liquid: on its way to the next page the front runs
 * ahead, a neck stretches between the two ends, gets thin, and pulls the rest along.
 *
 * It is one SVG path. Two springs of different stiffness carry its ends, and the sides between them
 * are curves whose waist depends on how far apart they are. At rest it is exactly the shape of a menu
 * entry, with the corners of the current theme. When the menu itself moves (a category opens), the
 * selection stays glued to its link. Without JavaScript the current link has a plain background.
 */
import { getMotionLevel } from '@utils/motion';

interface Box {
  y: number;
  h: number;
}
interface Spring extends Box {
  v: number;
  stiffness: number;
}

const FRONT = 330;
const BACK = 105;
const damping = (stiffness: number) => 2 * Math.sqrt(stiffness) * 0.96;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};
const px = (value: number) => value.toFixed(2);

/** Outline of the liquid between its upper and lower end, in a strip of the given width. */
function outline(width: number, corner: number, one: Box, two: Box): string {
  const [up, down] = one.y <= two.y ? [one, two] : [two, one];
  const upMiddle = up.y + up.h / 2;
  const downMiddle = down.y + down.h / 2;
  const distance = downMiddle - upMiddle;
  // Between neighbours it hardly narrows; from about three entries on the neck is thin
  const pull = smooth((distance / up.h - 0.35) / 3);
  // What flows through the neck is missing at the ends
  const side = (width * pull * 0.07) / 2;
  const left = side;
  const right = width - side;
  const neck = mix(width, width * 0.07, pull) / 2;
  const center = width / 2;
  const bend = Math.min(distance / 2, up.h * 1.15);
  const upJoint = upMiddle + bend;
  const downJoint = downMiddle - bend;
  const upCorner = Math.min(corner, up.h / 2);
  const downCorner = Math.min(corner, down.h / 2);
  const downEnd = down.y + down.h;

  return [
    `M${px(left)} ${px(upMiddle)}`,
    `V${px(up.y + upCorner)}`,
    `A${px(upCorner)} ${px(upCorner)} 0 0 1 ${px(left + upCorner)} ${px(up.y)}`,
    `H${px(right - upCorner)}`,
    `A${px(upCorner)} ${px(upCorner)} 0 0 1 ${px(right)} ${px(up.y + upCorner)}`,
    `V${px(upMiddle)}`,
    `C${px(right)} ${px(upMiddle + bend * 0.72)} ${px(center + neck)} ${px(upMiddle + bend * 0.42)} ${px(center + neck)} ${px(upJoint)}`,
    `V${px(downJoint)}`,
    `C${px(center + neck)} ${px(downMiddle - bend * 0.42)} ${px(right)} ${px(downMiddle - bend * 0.72)} ${px(right)} ${px(downMiddle)}`,
    `V${px(downEnd - downCorner)}`,
    `A${px(downCorner)} ${px(downCorner)} 0 0 1 ${px(right - downCorner)} ${px(downEnd)}`,
    `H${px(left + downCorner)}`,
    `A${px(downCorner)} ${px(downCorner)} 0 0 1 ${px(left)} ${px(downEnd - downCorner)}`,
    `V${px(downMiddle)}`,
    `C${px(left)} ${px(downMiddle - bend * 0.72)} ${px(center - neck)} ${px(downMiddle - bend * 0.42)} ${px(center - neck)} ${px(downJoint)}`,
    `V${px(upJoint)}`,
    `C${px(center - neck)} ${px(upMiddle + bend * 0.42)} ${px(left)} ${px(upMiddle + bend * 0.72)} ${px(left)} ${px(upMiddle)}`,
    'Z',
  ].join('');
}

function start(nav: HTMLElement) {
  const layer = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  layer.setAttribute('class', 'nav-liquid');
  layer.setAttribute('aria-hidden', 'true');
  const shape = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  layer.append(shape);
  const line = document.createElement('div');
  line.className = 'nav-line';
  line.setAttribute('aria-hidden', 'true');
  nav.append(layer, line);
  nav.setAttribute('data-liquid', '');

  let frame = 0;
  let last = 0;
  let shown = false;
  let width = 0;
  let corner = 0;
  const front: Spring = { y: 0, h: 0, v: 0, stiffness: FRONT };
  const back: Spring = { y: 0, h: 0, v: 0, stiffness: BACK };
  const ends = [front, back];

  /** Where the current link is. Nothing while its category is closed. */
  const target = (): Box | undefined => {
    const link = nav.querySelector<HTMLElement>('a[aria-current="page"]');
    if (!link || !link.closest('details')?.open) return undefined;
    const box = link.getBoundingClientRect();
    if (!box.height) return undefined;
    return { y: box.top - nav.getBoundingClientRect().top, h: box.height };
  };

  const draw = () => {
    shape.setAttribute('d', outline(width, corner, front, back));
    // The bar on the guide line stretches over the same distance
    const inset = front.h * 0.18;
    const top = Math.min(front.y, back.y) + inset;
    line.style.transform = `translate3d(0,${px(top)}px,0)`;
    line.style.height = `${px(Math.max(front.y + front.h, back.y + back.h) - inset - top)}px`;
  };

  const glue = () => {
    const box = target();
    shown = box !== undefined;
    layer.toggleAttribute('data-hidden', !shown);
    line.toggleAttribute('data-hidden', !shown);
    if (!box) return;
    width = layer.clientWidth;
    const link = nav.querySelector<HTMLElement>('a[aria-current="page"]')!;
    corner = Number.parseFloat(getComputedStyle(link).borderTopLeftRadius) || 0;
    for (const end of ends) Object.assign(end, box, { v: 0 });
    draw();
  };

  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  const tick = (now: number) => {
    const box = target();
    if (!box) {
      stop();
      return glue();
    }
    const elapsed = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60);
    last = now;
    const steps = Math.max(1, Math.ceil(elapsed / 0.006));
    const dt = elapsed / steps;
    let moving = false;
    for (const end of ends) {
      for (let i = 0; i < steps; i++) {
        end.v += (end.stiffness * (box.y - end.y) - damping(end.stiffness) * end.v) * dt;
        end.y += end.v * dt;
      }
      end.h += (box.h - end.h) * (1 - Math.exp(-elapsed * 14));
      if (Math.abs(box.y - end.y) > 0.3 || Math.abs(end.v) > 4) moving = true;
    }
    draw();
    if (moving) frame = requestAnimationFrame(tick);
    else {
      stop();
      glue();
    }
  };

  document.addEventListener('ue-kit:select', () => {
    // A closed drawer has no size: it is glued when it opens
    if (!shown || getMotionLevel() === 'off' || !target()) {
      stop();
      return glue();
    }
    if (frame) return;
    last = 0;
    frame = requestAnimationFrame(tick);
  });
  // Categories that open and close, wrapped titles, fonts, the drawer
  new ResizeObserver(() => {
    if (!frame) glue();
  }).observe(nav);
  nav.addEventListener('toggle', () => !frame && glue(), true);
  glue();
}

document.querySelectorAll<HTMLElement>('[data-docs-nav]').forEach(start);
