/**
 * Lights and particles of a plugin scene (`PluginScene.astro`).
 *
 * - Ambient particles are a pure function of the clock: nothing is stored between frames, so they go
 *   on without a jump when the reader moves to another page of the same plugin.
 * - Opening the plugin plays an arrival: the lights switch on one after the other, and a wave with
 *   sparks starts where the reader clicked. It never delays or blocks anything.
 * - Sprites are drawn once per color and stretched; no blur filters, no shadows, no layout reads in
 *   the loop. It stops in hidden tabs and slows down once the page scrolls away from the scene.
 * - Motion `off` draws one still frame, `subtle` leaves the arrival out and thins the particles.
 */
import type { ManualScene, SceneLight, ScenePoint } from '@config/site';
import { getMotionLevel, onMotionChange } from '@utils/motion';

type SceneData = Omit<ManualScene, 'image'>;

const root = document.documentElement;
const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const easeOut = (t: number) => 1 - (1 - clamp(t)) ** 3;
/** Same number for the same seed, on every page */
const random = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Soft dot, used for every glow. Stretched along a strip it becomes a tube of light. */
const sprites = new Map<string, HTMLCanvasElement>();
function sprite(color: string): HTMLCanvasElement {
  let canvas = sprites.get(color);
  if (canvas) return canvas;
  canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, color);
  gradient.addColorStop(0.35, `color-mix(in srgb, ${color} 42%, transparent)`);
  gradient.addColorStop(1, 'transparent');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  sprites.set(color, canvas);
  return canvas;
}

function start(host: HTMLElement) {
  const data = JSON.parse(host.dataset.scene!) as SceneData;
  const image = host.querySelector<HTMLImageElement>('.scene-image')!;
  const shade = host.querySelector<HTMLElement>('.scene-shade')!;
  const canvas = host.querySelector('canvas')!;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const [imageWidth, imageHeight] = data.size;
  const [focusX, focusY] = data.focus ?? [0.5, 0.5];
  const lights = data.lights ?? [];
  const order = switchOnOrder(lights, imageWidth);

  let width = 0;
  let height = 0;
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;
  let crowd = 1;
  let frame = 0;
  let last = 0;
  let away = 0;
  let accent = '#fff';
  /** Pointer, -1 to 1 from the middle, and the same eased */
  const pointer = { x: 0, y: 0 };
  const view = { x: 0, y: 0 };

  // Written by `PageTransitions.astro`: whether the plugin was just opened, and from where
  const arriving = root.dataset.arrive !== undefined && getMotionLevel() === 'full';
  const origin = {
    x: Number.parseFloat(root.style.getPropertyValue('--from-x')) / 100 || 0.5,
    y: Number.parseFloat(root.style.getPropertyValue('--from-y')) / 100 || 0.45,
  };
  /** With a page transition the picture needs a moment to fill the screen */
  const begin = performance.now() + (window.ueKitTransition ? 380 : 60);
  delete root.dataset.arrive;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = host.clientWidth;
    height = host.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Same arithmetic as `object-fit: cover`, for an image a little larger than the window
    const boxWidth = width * 1.06;
    const boxHeight = height * 1.06;
    scale = Math.max(boxWidth / imageWidth, boxHeight / imageHeight);
    offsetX = (boxWidth - imageWidth * scale) * focusX - width * 0.03;
    offsetY = (boxHeight - imageHeight * scale) * focusY - height * 0.03;
    crowd = clamp((width * height) / (1600 * 900), 0.4, 1.5);
    if (getMotionLevel() === 'off') draw(performance.now());
  };

  const place = ([x, y]: ScenePoint): ScenePoint => [
    offsetX + x * scale + view.x,
    offsetY + y * scale + view.y,
  ];

  /* ---- Lights ------------------------------------------------------------- */

  const drawLight = (light: SceneLight, on: number, time: number, seed: number) => {
    if (on <= 0) return;
    // Slow breathing; warm lights flicker a little, like fire
    const breath = 0.8 + 0.2 * Math.sin(time * (0.5 + random(seed) * 0.6) + seed * 2.4);
    const flash = arriving ? 1.8 * (1 - on) + clamp(1.6 - (performance.now() - begin) / 1500) * 0.7 : 0;

    if (light.kind === 'strip') {
      const [x1, y1] = place(light.from);
      const [x2, y2] = place(light.to);
      const length = Math.hypot(x2 - x1, y2 - y1) * easeOut(on);
      const thickness = Math.max(1, light.width * scale);
      ctx.save();
      ctx.translate(x1, y1);
      ctx.rotate(Math.atan2(x2 - x1, y1 - y2));
      ctx.globalAlpha = clamp((0.2 + flash * 0.4) * breath);
      ctx.drawImage(sprite(light.color), -thickness * 7, -length - thickness * 5, thickness * 14, length + thickness * 10);
      ctx.globalAlpha = clamp((0.34 + flash) * breath);
      ctx.fillStyle = light.color;
      ctx.fillRect(-thickness / 2, -length, thickness, length);
      ctx.restore();
      return;
    }

    const [x, y] = place(light.at);
    const radius = light.radius * scale;
    if (light.kind === 'glow') {
      const flicker = 0.7 + 0.18 * Math.sin(time * 7.3 + seed) + 0.12 * Math.sin(time * 13.7 + seed * 3);
      const size = radius * (0.94 + 0.06 * flicker);
      ctx.globalAlpha = clamp((0.34 + flash * 0.3) * flicker * on);
      ctx.drawImage(sprite(light.color), x - size, y - size * 1.25, size * 2, size * 2.5);
      return;
    }

    // A ring draws itself, then a brighter arc keeps travelling around it
    const sweep = Math.PI * 2 * easeOut(on);
    ctx.strokeStyle = light.color;
    ctx.lineCap = 'round';
    ctx.lineWidth = light.width * scale * 3.2;
    ctx.globalAlpha = clamp((0.1 + flash * 0.16) * breath);
    ctx.beginPath();
    ctx.arc(x, y, radius, -Math.PI / 2, -Math.PI / 2 + sweep);
    ctx.stroke();
    ctx.lineWidth = Math.max(1, light.width * scale);
    ctx.globalAlpha = clamp((0.34 + flash) * breath);
    ctx.stroke();
    if (on >= 1) {
      const head = time * 0.7;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = light.width * scale * 1.5;
      ctx.beginPath();
      ctx.arc(x, y, radius, head, head + 0.55);
      ctx.stroke();
    }
    ctx.globalAlpha = clamp((0.16 + flash * 0.12) * breath * on);
    ctx.drawImage(sprite(light.color), x - radius * 2.2, y - radius * 2.2, radius * 4.4, radius * 4.4);
  };

  /* ---- Particles ---------------------------------------------------------- */

  const drawParticles = (time: number, share: number) => {
    data.particles?.forEach((group, groupIndex) => {
      const count = Math.round(group.count * crowd * share);
      for (let index = 0; index < count; index++) {
        const seed = groupIndex * 1000 + index;
        const color = group.colors[index % group.colors.length];
        const depth = 0.35 + random(seed + 0.3) * 0.65;

        if (group.kind === 'embers' && group.from?.length) {
          const life = 5 + random(seed + 0.1) * 6;
          const age = (time / life + random(seed + 0.2)) % 1;
          const [x, y] = place(group.from[index % group.from.length]);
          const reach = (90 + random(seed + 0.5) * 340) * scale * 1.8;
          const drift = (random(seed + 0.6) - 0.35) * reach * 0.9 * age;
          const sway = Math.sin(time * (0.8 + depth) + seed) * 14 * age;
          const size = (1.4 + depth * 3.2) * (1 - age * 0.55);
          ctx.globalAlpha = Math.sin(Math.PI * Math.min(1, age * 1.06)) * 0.9;
          ctx.drawImage(sprite(color), x + drift + sway - size, y - reach * age - size, size * 2, size * 2);
          continue;
        }

        const speed = 5 + depth * 13;
        const wide = width + 40;
        const tall = height + 40;
        const x = (((random(seed + 0.4) * wide + time * speed * 0.7 + view.x * depth * 3) % wide) + wide) % wide - 20;
        const y =
          ((((random(seed + 0.7) * tall - time * speed * 0.45 + view.y * depth * 3) % tall) + tall) % tall) - 20 +
          Math.sin(time * 0.6 + seed) * 6;
        const size = 0.9 + depth * depth * 3;
        ctx.globalAlpha = (0.16 + 0.34 * depth) * (0.65 + 0.35 * Math.sin(time * (0.6 + depth) + seed * 1.7));
        ctx.drawImage(sprite(color), x - size, y - size, size * 2, size * 2);
      }
    });
  };

  /* ---- Arrival: a wave and sparks from the place of the click --------------- */

  const drawArrival = (elapsed: number) => {
    const x = origin.x * width;
    const y = origin.y * height;
    const far = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));

    for (const delay of [0, 0.16]) {
      const t = (elapsed - delay) / 1.5;
      if (t <= 0 || t >= 1) continue;
      ctx.globalAlpha = (1 - t) ** 2 * (delay ? 0.28 : 0.6);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1 + (1 - t) * (delay ? 3 : 7);
      ctx.beginPath();
      ctx.arc(x, y, far * easeOut(t), 0, Math.PI * 2);
      ctx.stroke();
    }

    const colors = data.particles?.flatMap((group) => group.colors) ?? [accent];
    for (let index = 0; index < 110 * crowd; index++) {
      const life = 1.1 + random(index + 0.15) * 1.5;
      const t = elapsed / life;
      if (t >= 1) continue;
      const angle = random(index + 0.35) * Math.PI * 2;
      const distance = far * (0.12 + random(index + 0.55) * 0.78) * easeOut(t);
      const size = (1.6 + random(index + 0.75) * 4.4) * (1 - t * 0.6);
      const px = x + Math.cos(angle) * distance;
      const py = y + Math.sin(angle) * distance * 0.8 - 46 * t * t;
      ctx.globalAlpha = (1 - t) ** 1.4;
      ctx.drawImage(sprite(colors[index % colors.length]), px - size, py - size, size * 2, size * 2);
    }
  };

  /* ---- Loop --------------------------------------------------------------- */

  function draw(now: number) {
    const level = getMotionLevel();
    const time = Date.now() / 1000;
    const elapsed = (now - begin) / 1000;
    ctx!.clearRect(0, 0, width, height);
    // Light adds up over a dark scene; over the pale fog of light mode it would vanish
    ctx!.globalCompositeOperation = root.dataset.theme === 'light' ? 'source-over' : 'lighter';

    lights.forEach((light, index) => {
      const on = arriving ? clamp((elapsed - order[index] * 0.95) / 0.75) : 1;
      drawLight(light, on, level === 'off' ? 0 : time, index);
    });
    if (level !== 'off') {
      const fadeIn = arriving ? clamp((elapsed - 0.5) / 1.2) : 1;
      if (fadeIn > 0) drawParticles(time, (level === 'subtle' ? 0.45 : 1) * fadeIn);
    }
    if (arriving && elapsed > 0 && elapsed < 2.8) drawArrival(elapsed);
    ctx!.globalAlpha = 1;
  }

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    // Mostly covered: 20 frames per second are plenty
    if (away > 0.9 && now - last < 50) return;
    const step = Math.min(64, now - last);
    last = now;
    const ease = 1 - Math.exp(-step / 260);
    view.x += (pointer.x * -9 - view.x) * ease;
    view.y += (pointer.y * -6 - view.y) * ease;
    image.style.transform = `translate3d(${view.x.toFixed(2)}px,${view.y.toFixed(2)}px,0)`;
    draw(now);
  };

  const run = () => {
    cancelAnimationFrame(frame);
    if (document.hidden) return;
    if (getMotionLevel() === 'off') {
      view.x = view.y = 0;
      image.style.transform = '';
      draw(performance.now() + 60000);
      return;
    }
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  /** Behind text the scene steps back; the first page of the manual keeps more of it */
  const quiet = data.quiet ?? 0.55;
  const scroll = () => {
    away = clamp(window.scrollY / (window.innerHeight * 0.7));
    const rest = document.querySelector('.docs-article[data-entry]') ? quiet * 0.4 : quiet;
    shade.style.opacity = (rest + (0.88 - rest) * away).toFixed(3);
  };

  const readAccent = () => {
    accent = getComputedStyle(root).getPropertyValue('--accent').trim() || '#fff';
  };

  readAccent();
  resize();
  // The arrival is seen in full, then the scene steps back for the text
  canvas.style.opacity = String(arriving ? 1 : (data.strength ?? 0.5));
  if (arriving) {
    shade.style.opacity = '0';
    setTimeout(() => {
      canvas.style.opacity = String(data.strength ?? 0.5);
      scroll();
    }, 2100);
  } else scroll();
  run();
  if (arriving) image.animate([{ opacity: 0.25, scale: 1.07 }, { opacity: 1, scale: 1 }], { duration: 2400, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('scroll', scroll, { passive: true });
  document.addEventListener('visibilitychange', run);
  document.addEventListener('ue-kit:page', scroll);
  if (window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener(
      'pointermove',
      (event) => {
        pointer.x = (event.clientX / width) * 2 - 1;
        pointer.y = (event.clientY / height) * 2 - 1;
      },
      { passive: true }
    );
  }
  onMotionChange(run);
  new MutationObserver(() => {
    readAccent();
    if (getMotionLevel() === 'off') run();
  }).observe(root, { attributeFilter: ['data-theme', 'data-accent'] });
}

/** The lights switch on from the middle of the picture to its sides: 0 for the first, 1 for the last. */
function switchOnOrder(lights: SceneLight[], width: number): number[] {
  const far = lights.map((light) => Math.abs((light.kind === 'strip' ? light.from[0] : light.at[0]) - width / 2));
  const most = Math.max(1, ...far);
  return far.map((distance) => distance / most);
}

document.querySelectorAll<HTMLElement>('[data-scene]').forEach(start);
