/**
 * Site shell behaviour: theme, dialogs, keyboard navigation, code copy.
 * Plain DOM on purpose: it runs on every page and must stay tiny.
 */

const root = document.documentElement;

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage can be blocked (private mode): the choice then lasts for this page
  }
}

/* ---- Click delegation --------------------------------------------------- */

const copyTimers = new WeakMap<Element, number>();

async function copyText(button: HTMLElement, text: string) {
  const label = button.querySelector<HTMLElement>('[data-label]') ?? button;
  button.dataset.idleLabel ??= label.textContent ?? 'Copy';
  try {
    await navigator.clipboard.writeText(text);
    label.textContent = 'Copied';
    button.dataset.copied = 'true';
  } catch {
    label.textContent = 'Copy failed';
  }
  window.clearTimeout(copyTimers.get(button));
  copyTimers.set(
    button,
    window.setTimeout(() => {
      label.textContent = button.dataset.idleLabel ?? 'Copy';
      delete button.dataset.copied;
    }, 1800)
  );
}

/** Fade of the theme. The one between pages is started by the browser */
let fading: ViewTransition | undefined;

document.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  // During a fade the browser gives every click to <html>: end the fade and pass the click on
  const fade = (document as { activeViewTransition?: ViewTransition | null }).activeViewTransition ?? fading;
  if (target === root && fade) {
    fade.skipTransition();
    void fade.finished.finally(() => {
      const hit = document.elementFromPoint(event.clientX, event.clientY);
      if (hit && hit !== root) hit.dispatchEvent(new MouseEvent('click', event));
    });
    return;
  }

  // Clicking the backdrop of a dialog hits the <dialog> element itself
  if (target instanceof HTMLDialogElement && target.matches('.drawer, .sheet')) {
    target.close();
    return;
  }

  document.querySelectorAll<HTMLDetailsElement>('details[data-switcher][open]').forEach((el) => {
    if (!el.contains(target)) el.open = false;
  });

  const el = target.closest<HTMLElement>(
    '[data-toggle-theme],[data-open-search],[data-open-dialog],[data-close-dialog],[data-copy-code],[data-copy-source],[data-dismiss-announcement],dialog a[href^="#"]'
  );
  if (!el) return;
  if (event.detail > 0) el.dataset.byPointer = '';

  if ('toggleTheme' in el.dataset) {
    const theme = (root.dataset.nextTheme ?? root.dataset.theme) === 'light' ? 'dark' : 'light';
    root.dataset.nextTheme = theme;
    write('ue-kit-theme', theme);
    const change = () => void (root.dataset.theme = theme);
    // The whole page fades at once (`transitions.css`). Pressed again halfway, the last choice wins
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fading = document.startViewTransition(change);
    } else change();
  } else if ('openSearch' in el.dataset) {
    window.dispatchEvent(new CustomEvent('ue-kit:open-search'));
  } else if (el.dataset.openDialog) {
    const dialog = document.getElementById(el.dataset.openDialog);
    if (dialog instanceof HTMLDialogElement && !dialog.open) dialog.showModal();
  } else if ('copyCode' in el.dataset) {
    const lines = el.closest('.code-window')?.querySelectorAll('pre .line');
    if (lines) void copyText(el, Array.from(lines, (line) => line.textContent ?? '').join('\n'));
  } else if (el.dataset.copySource) {
    const source = document.getElementById(el.dataset.copySource)?.textContent;
    if (source) void copyText(el, JSON.parse(source) as string);
  } else if ('dismissAnnouncement' in el.dataset) {
    const banner = el.closest<HTMLElement>('[data-announcement]');
    if (banner) {
      banner.hidden = true;
      write('ue-kit-announcement', banner.dataset.announcement ?? '');
    }
  } else {
    // Close buttons, and in-page links inside a sheet
    el.closest('dialog')?.close();
  }
});

/* ---- Dialogs ------------------------------------------------------------ */

// `close` does not bubble, so it is caught on its way down
document.addEventListener(
  'close',
  () => {
    const el = document.activeElement;
    if (!(el instanceof HTMLElement) || !('byPointer' in el.dataset)) return;
    delete el.dataset.byPointer;
    el.dataset.quiet = '';
    el.addEventListener('blur', () => delete el.dataset.quiet, { once: true });
  },
  true
);

/**
 * The page behind an open dialog stays put. Hiding its overflow would do that too, but the
 * scrollbar would blink away and back every time.
 */
function canScroll(target: EventTarget | null, delta: number): boolean {
  let el = target instanceof Element ? target : null;
  while (el && !(el instanceof HTMLDialogElement && !el.scrollHeight)) {
    const { overflowY } = getComputedStyle(el);
    if (/auto|scroll/.test(overflowY) && el.scrollHeight > el.clientHeight + 1) {
      if (delta < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
    }
    if (el instanceof HTMLDialogElement) return false;
    el = el.parentElement;
  }
  return false;
}

const holdWheel = (event: WheelEvent) => {
  if (!event.ctrlKey && !canScroll(event.target, event.deltaY)) event.preventDefault();
};
let touchY = 0;
const startTouch = (event: TouchEvent) => {
  touchY = event.touches[0]?.clientY ?? 0;
};
const holdTouch = (event: TouchEvent) => {
  if (event.touches.length !== 1 || !event.cancelable) return;
  if (!canScroll(event.target, touchY - event.touches[0].clientY)) event.preventDefault();
};
const SCROLL_KEYS: Record<string, number> = {
  ArrowDown: 1, ArrowUp: -1, PageDown: 1, PageUp: -1, End: 1, Home: -1, ' ': 1,
};
const holdKeys = (event: KeyboardEvent) => {
  const delta = SCROLL_KEYS[event.key];
  if (!delta || !(event.target instanceof Element)) return;
  if (event.target.closest('input, textarea, select, button, a, summary') && event.key !== 'PageDown' && event.key !== 'PageUp') return;
  if (!canScroll(event.target, delta)) event.preventDefault();
};

let holding = false;
new MutationObserver(() => {
  const open = document.querySelector('dialog[open]') !== null;
  if (open === holding) return;
  holding = open;
  const change = open ? 'addEventListener' : 'removeEventListener';
  document[change]('wheel', holdWheel as EventListener, { passive: false } as AddEventListenerOptions);
  document[change]('touchstart', startTouch as EventListener, { passive: true } as AddEventListenerOptions);
  document[change]('touchmove', holdTouch as EventListener, { passive: false } as AddEventListenerOptions);
  document[change]('keydown', holdKeys as EventListener);
}).observe(document.body, { subtree: true, childList: true, attributeFilter: ['open'] });

/* ---- Keyboard ----------------------------------------------------------- */

const isMac = /mac os|iphone|ipad/i.test(navigator.userAgent);
if (isMac) {
  document.querySelectorAll('[data-search-kbd]').forEach((el) => (el.textContent = '⌘ K'));
}

let awaitingJump = 0;

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    document.querySelectorAll<HTMLDetailsElement>('details[data-switcher][open]').forEach((el) => {
      el.open = false;
      el.querySelector('summary')?.focus();
    });
  }

  if (root.dataset.keyboardNav !== 'true') return;
  if (event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]')) return;
  if (
    event.target instanceof HTMLElement &&
    event.target.closest('input, textarea, select, [contenteditable="true"]')
  ) {
    return;
  }

  if (event.key === '/') {
    event.preventDefault();
    window.dispatchEvent(new CustomEvent('ue-kit:open-search'));
    return;
  }

  const key = event.key.toLowerCase();
  if (awaitingJump && Date.now() - awaitingJump < 1200) {
    awaitingJump = 0;
    const link = document.querySelector<HTMLAnchorElement>(`[data-shortcut="${CSS.escape(key)}"]`);
    if (link) {
      event.preventDefault();
      link.click();
    }
    return;
  }
  awaitingJump = key === 'g' ? Date.now() : 0;
});

/* ---- Smooth scroll ------------------------------------------------------ */

if (
  root.dataset.smoothScroll === 'true' &&
  window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches
) {
  void import('./scroll');
}
