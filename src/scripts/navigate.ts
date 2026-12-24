/**
 * Moving between the pages of one manual without loading a new document.
 *
 * The menu, the panels and the scene stay where they are: only the parts marked with `data-part`
 * (title, text, page tools, breadcrumb) are fetched and exchanged, with a short fade. Every page is
 * still a normal static page with its own address, so links, search engines, reloads and "open in a
 * new tab" work as before.
 *
 * It listens to the Navigation API, which reports links, scripts and the back button alike. A browser
 * without it, a page of another manual, or anything unexpected simply loads the page.
 *
 * Events on `document`:
 *   `ue-kit:select`  a page was chosen; its link in the menu is current already (`liquid.ts`)
 *   `ue-kit:page`    the new content is in place: scripts that look at the content start again
 */
import { getMotionLevel } from '@utils/motion';

interface NavigateEvent extends Event {
  canIntercept: boolean;
  hashChange: boolean;
  downloadRequest: string | null;
  formData: FormData | null;
  navigationType: 'push' | 'replace' | 'reload' | 'traverse';
  destination: { url: string; key: string };
  signal: AbortSignal;
  intercept(options: { handler: () => Promise<void>; scroll?: 'manual'; focusReset?: 'manual' }): void;
  scroll(): void;
}

const root = document.documentElement;
const HEAD = [
  'meta[name="description"]',
  'link[rel="canonical"]',
  'meta[property="og:title"]',
  'meta[property="og:description"]',
  'meta[property="og:url"]',
];
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

interface Navigation extends EventTarget {
  currentEntry: { key: string } | null;
}

const navigation = (window as unknown as { navigation?: Navigation }).navigation;
/** Where every page of the history was left. Browsers forget it for pages that never scrolled. */
const left = new Map<string, number>();

const pathOf = (url: string | URL | Location) =>
  new URL(typeof url === 'string' ? url : url.href, location.href).pathname.replace(/\/+$/, '');
const part = (name: string, from: Document = document) =>
  from.querySelector<HTMLElement>(`[data-part="${name}"]`);

/** Links to a page in the menu of this manual (sidebar and drawer). None: not a page of it. */
function menuLinks(path: string): HTMLAnchorElement[] {
  return [...document.querySelectorAll<HTMLAnchorElement>('[data-docs-nav] a')].filter(
    (link) => pathOf(link.href) === path
  );
}

/* ---- Fetching ------------------------------------------------------------- */

const pages = new Map<string, Promise<string>>();

function load(path: string): Promise<string> {
  let page = pages.get(path);
  if (!page) {
    page = fetch(`${path}/`, { credentials: 'same-origin' }).then((response) => {
      if (!response.ok) throw new Error(`${response.status} ${path}`);
      return response.text();
    });
    // A failed page is asked for again next time
    page.catch(() => pages.delete(path));
    pages.set(path, page);
    if (pages.size > 24) pages.delete(pages.keys().next().value!);
  }
  return page;
}

/** The page is on its way while the pointer is still over the link. */
function prefetch(event: Event) {
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
  if (!link || link.origin !== location.origin) return;
  const path = pathOf(link.href);
  if (path !== pathOf(location) && menuLinks(path).length > 0) void load(path).catch(() => {});
}

/* ---- Menu ------------------------------------------------------------------ */

function select(path: string) {
  document.querySelectorAll('[data-docs-nav] a[aria-current="page"]').forEach((link) => link.removeAttribute('aria-current'));
  document.querySelectorAll('[data-docs-nav] [data-has-current]').forEach((group) => group.removeAttribute('data-has-current'));
  for (const link of menuLinks(path)) {
    link.setAttribute('aria-current', 'page');
    const group = link.closest('details');
    group?.setAttribute('data-has-current', '');
    if (group && !group.open) group.open = true;
    // Reached from the text or the search: bring it into view inside the menu
    const menu = link.closest<HTMLElement>('.docs-sidebar');
    if (!menu?.clientHeight) continue;
    const box = link.getBoundingClientRect();
    const frame = menu.getBoundingClientRect();
    if (box.top < frame.top || box.bottom > frame.bottom) {
      menu.scrollBy({ top: box.top - frame.top - frame.height / 2, behavior: getMotionLevel() === 'off' ? 'instant' : 'smooth' });
    }
  }
  document.dispatchEvent(new Event('ue-kit:select'));
}

/* ---- Exchange --------------------------------------------------------------- */

const styleSheets = (from: Document) =>
  [...from.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].map((link) => link.getAttribute('href')).sort().join();

/** Scripts that come out of a parsed page never run: a copy does. */
function revive(parent: HTMLElement) {
  parent.querySelectorAll('script').forEach((old) => {
    if (old.type && old.type !== 'module' && old.type !== 'text/javascript') return;
    const script = document.createElement('script');
    for (const { name, value } of old.attributes) script.setAttribute(name, value);
    script.textContent = old.textContent;
    old.replaceWith(script);
  });
}

function exchange(next: Document) {
  document.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach((dialog) => dialog.close());
  for (const current of document.querySelectorAll<HTMLElement>('[data-part]')) {
    const fresh = part(current.dataset.part!, next)!;
    // Copies, not the parsed nodes themselves: a <video> made outside a page is refused by the browser
    // before it gets here, and stays broken
    current.replaceChildren(...[...fresh.childNodes].map((node) => document.importNode(node, true)));
    revive(current);
  }
  const article = document.querySelector<HTMLElement>('.docs-article')!;
  const entry = next.querySelector<HTMLElement>('.docs-article')?.dataset.entry;
  if (entry === undefined) delete article.dataset.entry;
  else article.dataset.entry = entry;

  document.title = next.title;
  for (const selector of HEAD) {
    const fresh = next.head.querySelector(selector);
    if (fresh) document.head.querySelector(selector)?.replaceWith(document.adoptNode(fresh));
  }
  root.dataset.motionFeatures = next.documentElement.dataset.motionFeatures ?? '';
  // React blocks of the old page let go of their listeners (Astro waits for this event)
  document.dispatchEvent(new Event('astro:after-swap'));
}

const fade = (el: HTMLElement | null, frames: Keyframe[], options: KeyframeAnimationOptions) =>
  el?.animate(frames, { fill: 'both', ...options });

let leaving: Animation[] = [];

async function show(url: URL, event: NavigateEvent) {
  const path = pathOf(url);
  const still = getMotionLevel() === 'off';
  select(path);
  const slow = window.setTimeout(() => (root.dataset.loading = ''), 220);
  try {
    const next = new DOMParser().parseFromString(await load(path), 'text/html');
    if (event.signal.aborted) return;
    const parts = [...document.querySelectorAll<HTMLElement>('[data-part]')];
    // Another version of the site was published, or the page is built differently
    if (!parts.every((el) => part(el.dataset.part!, next)) || styleSheets(next) !== styleSheets(document)) {
      return location.reload();
    }

    root.dataset.soft = '';
    if (!still) {
      if (leaving.length === 0) {
        leaving = ['header', 'text', 'tail', 'tools']
          .map((name) => fade(part(name), [{ opacity: 1 }, { opacity: 0 }], { duration: 130, easing: 'ease-in' }))
          .filter((animation) => animation !== undefined);
      }
      await Promise.all(leaving.map((animation) => animation.finished)).catch(() => {});
      if (event.signal.aborted) return;
    }

    const panel = document.querySelector<HTMLElement>('.doc-panel');
    const before = panel?.getBoundingClientRect().top ?? 0;
    const lost = !document.activeElement?.closest('[data-docs-nav]');
    exchange(next);

    // The browser goes to the top, to the #section, or back to where the reader was
    document.dispatchEvent(new Event('ue-kit:jump'));
    root.style.scrollBehavior = 'auto';
    const place = event.navigationType === 'traverse' ? left.get(event.destination.key) : undefined;
    if (place === undefined) event.scroll();
    else window.scrollTo(0, place);
    root.style.scrollBehavior = '';
    document.dispatchEvent(new Event('ue-kit:page'));

    if (lost) document.querySelector<HTMLElement>('.docs-article')?.focus({ preventScroll: true });
    announce(document.title);
    leaving.forEach((animation) => animation.cancel());
    leaving = [];
    if (still) return;

    // The panel glides from where it was to its new place, and the text comes in with it
    const bar = document.querySelector<HTMLElement>('.workspace-bar')?.offsetHeight || 60;
    const shift = panel ? Math.max(before, bar) - panel.getBoundingClientRect().top : 0;
    if (Math.abs(shift) > 1 && Math.abs(shift) < window.innerHeight) {
      fade(panel, [{ translate: `0 ${shift}px` }, { translate: '0 0' }], { duration: 560, easing: EASE, fill: 'none' });
    }
    fade(part('header'), [{ opacity: 0, translate: '0 10px' }, { opacity: 1, translate: '0 0' }], { duration: 420, delay: 40, easing: EASE, fill: 'backwards' });
    fade(part('text'), [{ opacity: 0, translate: '0 16px' }, { opacity: 1, translate: '0 0' }], { duration: 480, delay: 70, easing: EASE, fill: 'backwards' });
    for (const name of ['tail', 'tools']) {
      fade(part(name), [{ opacity: 0 }, { opacity: 1 }], { duration: 360, delay: 90, easing: 'ease-out', fill: 'backwards' });
    }
  } catch {
    if (!event.signal.aborted) location.reload();
  } finally {
    window.clearTimeout(slow);
    if (!event.signal.aborted) delete root.dataset.loading;
  }
}

/** Screen readers hear the new title, as they would after a page load. */
let status: HTMLElement | undefined;
function announce(text: string) {
  if (!status) {
    status = document.createElement('p');
    status.className = 'sr-only';
    status.setAttribute('role', 'status');
    document.body.append(status);
  }
  status.textContent = text;
}

/* ---- Start -------------------------------------------------------------------- */

if (navigation && document.querySelector('[data-docs-nav]') && part('text')) {
  navigation.addEventListener('navigate', (raw) => {
    const event = raw as NavigateEvent;
    if (!event.canIntercept || event.hashChange || event.downloadRequest !== null || event.formData) return;
    if (event.navigationType === 'reload') return;
    if (navigation.currentEntry) left.set(navigation.currentEntry.key, window.scrollY);
    const url = new URL(event.destination.url);
    const path = pathOf(url);
    if (menuLinks(path).length === 0) return;
    if (path === pathOf(location)) {
      // The page being read: back to its top, nothing to load
      if (event.navigationType === 'traverse' || url.hash) return;
      event.intercept({
        scroll: 'manual',
        focusReset: 'manual',
        handler: async () => window.scrollTo({ top: 0, behavior: getMotionLevel() === 'off' ? 'instant' : 'smooth' }),
      });
      return;
    }
    event.intercept({ scroll: 'manual', focusReset: 'manual', handler: () => show(url, event) });
  });
  document.addEventListener('pointerover', prefetch, { passive: true });
  document.addEventListener('focusin', prefetch);
  document.addEventListener('touchstart', prefetch, { passive: true });
}
