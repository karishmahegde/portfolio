/**
 * Site navbar (React island). Spec: style guide → Components → Navbar.
 *
 * The frosted background is a sibling layer, not on <header>: an element
 * with backdrop-filter becomes the backdrop root for its children, so the
 * mobile panel inside it would stop blurring the page.
 */
import { useEffect, useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { NavLink } from '../config/site';

interface Props {
  links: NavLink[];
  resumeUrl: string;
  /** Optimised logo from astro:assets (48px, 1x to 3x). */
  logo: { src: string; srcSet: string };
  /** Set off the home page: links lead to the home page's sections, and
   *  this one stays marked as current. */
  activeId?: string;
}

/** Scroll distance before the bar turns frosted. */
const SCROLL_THRESHOLD = 24;
/** Safari < 18 needs the prefix; set inline because the CSS build strips it. */
const SAFARI_BLUR = { WebkitBackdropFilter: 'blur(6px)' } as const;

/** The bar's background runs 24px past the bar and fades out (soft edge). */
const SOFT_EDGE_FADE = 'linear-gradient(to bottom, #000 calc(100% - 40px), transparent)';
const SOFT_EDGE = { ...SAFARI_BLUR, maskImage: SOFT_EDGE_FADE, WebkitMaskImage: SOFT_EDGE_FADE } as const;
/** Over cream: a light tint with a stronger blur, so it stays see-through
 *  but text passing under the links is softened enough to keep them clear. */
const SAFARI_BLUR_LIGHT = { WebkitBackdropFilter: 'blur(12px)' } as const;
const SOFT_EDGE_LIGHT = { ...SAFARI_BLUR_LIGHT, maskImage: SOFT_EDGE_FADE, WebkitMaskImage: SOFT_EDGE_FADE } as const;

const BAR =
  'absolute left-0 top-[calc(50%-0.875px)] h-[1.75px] w-full rounded-full bg-current transition-[translate,rotate,scale,opacity] duration-250 ease-in-out';

/** Matches --breakpoint-nav in global.css. */
const NAV_QUERY = '(min-width: 1024px)';

/** The section being read: the last linked section whose top has passed a
 *  line a third of the way down the screen. */
function sectionInView(links: NavLink[]) {
  const line = window.innerHeight / 3;
  let current = links[0]?.id ?? '';
  for (const link of links) {
    const el = document.getElementById(link.id);
    if (el && el.getBoundingClientRect().top <= line) current = link.id;
  }
  return current;
}

function DownloadIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
    </svg>
  );
}

export default function Navbar({ links, resumeUrl, logo, activeId }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [currentId, setCurrentId] = useState(activeId ?? links[0]?.id ?? '');
  const [overLight, setOverLight] = useState(false);
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  // Also checks what is under the bar, to switch to the light look.
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > SCROLL_THRESHOLD);
      if (!activeId) setCurrentId(sectionInView(links));
      const bar = headerRef.current?.getBoundingClientRect();
      if (!bar) return;
      // The innermost marked area wins, so a dark area (.tone-dark) inside
      // a light area keeps the dark look.
      const isLightAt = (y: number) =>
        document
          .elementsFromPoint(window.innerWidth / 2, y)
          .map((el) => el.closest('.tone-light, .tone-dark'))
          .find(Boolean)
          ?.classList.contains('tone-light') ?? false;
      // Render the light/dark switch in the same frame as the scroll, so
      // the bar and its links never disagree for a frame after a jump.
      flushSync(() => setOverLight(isLightAt(bar.top + bar.height / 2)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [links, activeId]);

  // The address follows the section in view, so a copied link opens where
  // the reader was. replaceState: no extra back-button entries. Home is the
  // plain address.
  useEffect(() => {
    if (activeId) return;
    const hash = currentId && currentId !== links[0]?.id ? `#${currentId}` : '';
    if (window.location.hash === hash) return;
    history.replaceState(null, '', `${window.location.pathname}${window.location.search}${hash}`);
  }, [currentId, links, activeId]);

  // Open menu: lock scroll; close on Escape, outside click or widening.
  useEffect(() => {
    if (!open) return;

    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const desktop = window.matchMedia(NAV_QUERY);
    const onBreakpoint = () => {
      if (desktop.matches) setOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    desktop.addEventListener('change', onBreakpoint);
    return () => {
      root.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
      desktop.removeEventListener('change', onBreakpoint);
    };
  }, [open]);

  const frosted = scrolled || open;
  const light = overLight && !open;

  const linkClass = (id: string, size: 'bar' | 'menu') => {
    const current = id === currentId;
    const onLight = size === 'bar' && light;
    return [
      // Colour eases on hover only: when the bar switches between light and
      // dark, the links switch with it instantly instead of fading through
      // dark-on-dark.
      'whitespace-nowrap font-body uppercase hover:transition-colors hover:duration-250',
      size === 'bar' ? 'text-ui font-medium' : 'block py-2 text-menu font-normal tracking-ui',
      // Current section on the light bar: ink with a pink underline, since
      // pink text on cream is only 1.9:1.
      current
        ? onLight
          ? 'text-ink underline decoration-pink decoration-2 underline-offset-[6px]'
          : 'text-pink'
        : onLight
          ? 'text-ink hover:text-steel'
          : 'text-cream hover:text-steel-light',
    ].join(' ');
  };

  return (
    <header ref={headerRef} className="fixed inset-x-0 top-0 z-40 isolate">
      <div
        aria-hidden="true"
        style={open ? SAFARI_BLUR : light ? SOFT_EDGE_LIGHT : SOFT_EDGE}
        className={[
          // Only the scroll fade-in animates; the light/dark switch is
          // instant.
          'nav-frosted absolute inset-x-0 top-0 -z-10 transition-opacity duration-250 ease-in-out',
          light ? 'backdrop-blur-[12px]' : 'backdrop-blur-[6px]',
          open ? 'bottom-0' : '-bottom-[24px]',
          frosted ? 'opacity-100' : 'opacity-0',
          open ? 'nav-frosted-strong' : light ? 'nav-frosted-light' : '',
        ].join(' ')}
      />

      <nav aria-label="Main" className="wrap flex h-(--nav-height) items-center justify-between gap-4">
        <a href="/" aria-label="Karishma Hegde, home" className="shrink-0 rounded-full">
          <img src={logo.src} srcSet={logo.srcSet} width={48} height={48} alt="" className="block size-[48px]" />
        </a>

        <ul className="hidden items-center gap-[40px] nav:flex">
          {links.map((link) => (
            <li key={link.id}>
              <a
                href={`${activeId ? '/' : ''}#${link.id}`}
                className={linkClass(link.id, 'bar')}
                aria-current={link.id === currentId ? 'location' : undefined}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <a href={resumeUrl} target="_blank" rel="noopener" className="btn btn-special hidden shrink-0 nav:inline-flex">
          Resume
          <span className="sr-only"> (opens in a new tab)</span>
          <DownloadIcon />
        </a>

        <button
          ref={toggleRef}
          type="button"
          className={[
            'inline-flex size-[44px] items-center justify-center rounded-full nav:hidden',
            light ? 'text-ink' : 'text-cream',
          ].join(' ')}
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((value) => !value)}
        >
          {/* Diagonals look thinner than horizontals, so the cross bars
              are thickened 15% (scale-y). */}
          <span aria-hidden="true" className="relative block h-[16px] w-[21px]">
            <span
              className={[
                BAR,
                open ? 'translate-y-0 rotate-45 scale-y-[1.15]' : '-translate-y-[7px]',
              ].join(' ')}
            />
            <span className={[BAR, open ? 'opacity-0' : 'opacity-100'].join(' ')} />
            <span
              className={[
                BAR,
                open ? 'translate-y-0 -rotate-45 scale-y-[1.15]' : 'translate-y-[7px]',
              ].join(' ')}
            />
          </span>
        </button>
      </nav>

      {/* Always rendered so CSS can animate closing too; inert while
          closed. */}
      <div
        id={menuId}
        inert={!open}
        style={SAFARI_BLUR}
        className={[
          'nav-frosted nav-frosted-strong backdrop-blur-[6px] absolute inset-x-0 top-full max-h-[calc(100dvh-var(--nav-height))] overflow-y-auto border-b border-cream/12 nav:hidden',
          'transition-[opacity,translate,visibility] duration-250 ease-in-out',
          open ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0',
        ].join(' ')}
      >
        <div className="wrap py-5">
          <ul className="flex flex-col gap-1">
            {links.map((link) => (
              <li key={link.id}>
                <a
                  href={`${activeId ? '/' : ''}#${link.id}`}
                  className={linkClass(link.id, 'menu')}
                  aria-current={link.id === currentId ? 'location' : undefined}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <a href={resumeUrl} target="_blank" rel="noopener" className="btn btn-special mt-5" onClick={() => setOpen(false)}>
            Resume
            <span className="sr-only"> (opens in a new tab)</span>
            <DownloadIcon />
          </a>
        </div>
      </div>
    </header>
  );
}
