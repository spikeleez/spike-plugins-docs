/** "On this page" and the reading progress. Starts again on every page (`navigate.ts`). */

let links: HTMLAnchorElement[] = [];
let headings: HTMLElement[] = [];
let activeId = '';
let queued = false;

function update() {
  queued = false;
  const bar = document.getElementById('reading-progress');
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;

  // Last heading above the reading line; the final one once the page bottoms out
  const atEnd = max > 0 && window.scrollY >= max - 2;
  const current = atEnd
    ? headings.at(-1)
    : (headings.findLast((el) => el.getBoundingClientRect().top <= 160) ?? headings[0]);
  if (!current || current.id === activeId) return;
  activeId = current.id;
  links.forEach((link) => {
    if (link.dataset.toc === activeId) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
  // One marker slides along the inspector list instead of jumping between links
  const marked = document.querySelector<HTMLElement>('.inspector [data-toc][aria-current]');
  const list = marked?.closest<HTMLElement>('.toc');
  if (marked && list) {
    list.style.setProperty('--toc-y', `${marked.offsetTop}px`);
    list.style.setProperty('--toc-h', `${marked.offsetHeight}px`);
  }
}

function queue() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(update);
}

function start() {
  links = [...document.querySelectorAll<HTMLAnchorElement>('[data-toc]')];
  headings = [...new Set(links.map((link) => link.dataset.toc ?? ''))]
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => el !== null);
  activeId = '';
  update();
}

start();
window.addEventListener('scroll', queue, { passive: true });
window.addEventListener('resize', queue, { passive: true });
document.addEventListener('ue-kit:page', start);

// Keep the current page visible when a manual has a long sidebar
const sidebar = document.querySelector<HTMLElement>('.docs-sidebar');
const activeLink = sidebar?.querySelector<HTMLElement>('.docs-nav [aria-current="page"]');
if (sidebar && activeLink && activeLink.offsetTop > sidebar.clientHeight - 80) {
  sidebar.scrollTop = activeLink.offsetTop - sidebar.clientHeight / 2;
}
