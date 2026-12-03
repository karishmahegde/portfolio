/**
 * In-page links (navbar, hero buttons, "Read more →") glide to their
 * section instead of the browser's jump: an ease-in-out curve, 0.6s for
 * short hops up to 1.4s for the longest (owner, 2026-12-03).
 *
 * The band's cards slide sideways as the page scrolls through it, which
 * looks messy mid-glide, so a trip that would pass the band first cuts to
 * half a screen short of the destination and glides only the rest.
 * With reduced motion the page jumps instantly.
 */
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Where the browser itself would scroll to: respects scroll-padding and scroll-margin. */
function targetY(el: HTMLElement) {
  const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return Math.min(Math.max(el.getBoundingClientRect().top + window.scrollY - padding - margin, 0), max);
}

function jump(y: number) {
  window.scrollTo({ top: y, behavior: 'instant' });
  // The browser only fires 'scroll' in the next frame; fire it now so the
  // navbar switches its light/dark look before this frame is painted.
  window.dispatchEvent(new Event('scroll'));
}

function glide(y: number) {
  const start = window.scrollY;
  const distance = y - start;
  const duration = Math.min(Math.max(600 + Math.abs(distance) * 0.13, 600), 1400);
  const t0 = performance.now();
  return new Promise<void>((resolve) => {
    const step = (now: number) => {
      const t = Math.min((now - t0) / duration, 1);
      jump(start + distance * easeInOutCubic(t));
      if (t < 1) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
}

/**
 * The scroll positions during which the band is pinned and sliding, or
 * null when it isn't pinned (phones) or isn't on the page.
 */
function slidingRange() {
  const band = document.querySelector<HTMLElement>('[data-focus]');
  const pin = band?.querySelector<HTMLElement>('[data-focus-pin]');
  if (!band || !pin || getComputedStyle(pin).position !== 'sticky') return null;
  const top = band.getBoundingClientRect().top + window.scrollY;
  const pinTop = parseFloat(getComputedStyle(pin).top) || 0;
  const padBottom = parseFloat(getComputedStyle(band).paddingBottom) || 0;
  return {
    start: top - pinTop,
    end: top + band.offsetHeight - padBottom - pin.offsetHeight - pinTop,
  };
}

/** Glide there; if the way passes the sliding band, cut past it first. */
async function travel(y: number) {
  const start = window.scrollY;
  const range = slidingRange();
  const half = window.innerHeight / 2;
  if (range && Math.min(start, y) < range.end && Math.max(start, y) > range.start) {
    // Start the glide up to half a screen short of the destination, never
    // inside the sliding stretch.
    const cut = y > start ? Math.max(y - half, range.end) : Math.min(y + half, range.start);
    if ((y > start && cut > start && cut < y) || (y < start && cut < start && cut > y)) jump(cut);
  }
  await glide(y);
}

// The dev server swaps this script in live; replace any older copy's click
// handler so only the latest code runs.
const registry = window as Window & { __anchorClick?: (event: MouseEvent) => void };
if (registry.__anchorClick) document.removeEventListener('click', registry.__anchorClick);
registry.__anchorClick = (event: MouseEvent) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
  const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  const id = link?.getAttribute('href')?.slice(1);
  const target = id ? document.getElementById(id) : null;
  if (!target) return;
  event.preventDefault();
  history.pushState(null, '', `#${id}`);

  // Wait two frames, so an open mobile menu has closed and released the
  // scroll lock first.
  requestAnimationFrame(() =>
    requestAnimationFrame(async () => {
      const y = targetY(target);
      if (reducedMotion.matches) jump(y);
      else await travel(y);
      // Move keyboard focus to the section, as a normal link jump does.
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }),
  );
};
document.addEventListener('click', registry.__anchorClick);
