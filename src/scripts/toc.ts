/** Marks the section being read in "On this page". */

const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-toc]')];
const headings = [...new Set(links.map((link) => link.dataset.toc ?? ''))]
  .map((id) => document.getElementById(id))
  .filter((el) => el !== null);
const panel = document.querySelector<HTMLElement>('.inspector');
let activeId = '';
let queued = false;

function update() {
  queued = false;
  // Last heading above the reading line; the final one once the page bottoms out
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const atEnd = max > 0 && window.scrollY >= max - 2;
  const current = atEnd
    ? headings.at(-1)
    : (headings.findLast((el) => el.getBoundingClientRect().top <= 180) ?? headings[0]);
  if (!current || current.id === activeId) return;
  activeId = current.id;
  for (const link of links) {
    if (link.dataset.toc !== activeId) {
      link.removeAttribute('aria-current');
      continue;
    }
    link.setAttribute('aria-current', 'true');
    // Long references: the list follows the text
    if (panel?.contains(link)) {
      const box = link.getBoundingClientRect();
      const frame = panel.getBoundingClientRect();
      if (box.top < frame.top || box.bottom > frame.bottom) {
        panel.scrollTop += box.top - frame.top - frame.height / 2;
      }
    }
  }
}

function queue() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(update);
}

update();
window.addEventListener('scroll', queue, { passive: true });
window.addEventListener('resize', queue, { passive: true });
