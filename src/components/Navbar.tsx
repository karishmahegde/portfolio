/**
 * Site navbar (React island). Spec: style guide → Components → Navbar.
 *
 * The frosted background is a sibling layer, not on <header>: an element
 * with backdrop-filter becomes the backdrop root for its children, so the
 * mobile panel inside it would stop blurring the page.
 */
import { useEffect, useId, useRef, useState } from 'react';
import type { NavLink } from '../config/site';

interface Props {
  currentPath: string;
  links: NavLink[];
  resumeUrl: string;
  /** Optimised logo from astro:assets (48px, 1x to 3x). */
  logo: { src: string; srcSet: string };
}

/** Scroll distance before the bar turns frosted. */
const SCROLL_THRESHOLD = 24;
/** Safari < 18 needs the prefix; set inline because the CSS build strips it. */
const SAFARI_BLUR = { WebkitBackdropFilter: 'blur(6px)' } as const;

/** Dark bar only: the background runs 24px past the bar and fades out. */
const SOFT_EDGE_FADE = 'linear-gradient(to bottom, #000 calc(100% - 40px), transparent)';
const SOFT_EDGE = { ...SAFARI_BLUR, maskImage: SOFT_EDGE_FADE, WebkitMaskImage: SOFT_EDGE_FADE } as const;

const BAR =
  'absolute left-0 top-[calc(50%-0.875px)] h-[1.75px] w-full rounded-full bg-current transition-[translate,rotate,scale,opacity] duration-250 ease-in-out';

/** Matches --breakpoint-nav in global.css. */
const NAV_QUERY = '(min-width: 1024px)';

function normalise(path: string) {
  return path.length > 1 ? path.replace(/\/+$/, '') : path;
}

/** Home matches only "/". Other links also match their sub-pages (e.g. /works/petpals). */
function isCurrent(href: string, currentPath: string) {
  const path = normalise(currentPath);
  if (href === '/') return path === '/';
  return path === href || path.startsWith(`${href}/`);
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

export default function Navbar({ currentPath, links, resumeUrl, logo }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [overLight, setOverLight] = useState(false);
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  // Also checks what is under the bar, to switch to the light look.
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > SCROLL_THRESHOLD);
      const bar = headerRef.current?.getBoundingClientRect();
      if (!bar) return;
      const under = document.elementsFromPoint(window.innerWidth / 2, bar.top + bar.height / 2);
      // The innermost marked area wins, so a dark area (.tone-dark) inside
      // a light area keeps the dark look.
      const area = under.map((el) => el.closest('.tone-light, .tone-dark')).find(Boolean);
      setOverLight(area?.classList.contains('tone-light') ?? false);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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

  // Current page on the dark bar is 3.5:1, below AA on purpose (accepted
  // in the guide); aria-current still marks it.
  const linkClass = (href: string, size: 'bar' | 'menu') => {
    const current = isCurrent(href, currentPath);
    const onLight = size === 'bar' && light;
    return [
      'whitespace-nowrap font-body uppercase transition-colors duration-250',
      size === 'bar' ? 'text-ui font-medium' : 'block py-2 text-menu font-normal tracking-ui',
      // Current page on the light bar: ink with a pink underline, since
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
        style={open || light ? SAFARI_BLUR : SOFT_EDGE}
        className={[
          'nav-frosted backdrop-blur-[6px] absolute inset-x-0 top-0 -z-10 transition-[opacity,background-color] duration-250 ease-in-out',
          open || light ? 'bottom-0' : '-bottom-[24px]',
          frosted ? 'opacity-100' : 'opacity-0',
          open ? 'nav-frosted-strong' : light ? 'nav-frosted-light' : '',
        ].join(' ')}
      />

      <div
        aria-hidden="true"
        className={[
          'nav-veil-light pointer-events-none absolute inset-x-0 top-full -z-10 h-[24px] transition-opacity duration-250 ease-in-out',
          light && frosted ? 'opacity-100' : 'opacity-0',
        ].join(' ')}
      />

      <nav aria-label="Main" className="wrap flex h-(--nav-height) items-center justify-between gap-4">
        <a href="/" aria-label="Karishma Hegde, home" className="shrink-0 rounded-full">
          <img src={logo.src} srcSet={logo.srcSet} width={48} height={48} alt="" className="block size-[48px]" />
        </a>

        <ul className="hidden items-center gap-[40px] nav:flex">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className={linkClass(link.href, 'bar')}
                aria-current={isCurrent(link.href, currentPath) ? 'page' : undefined}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <a href={resumeUrl} className="btn btn-special hidden shrink-0 nav:inline-flex">
          Resume
          <DownloadIcon />
        </a>

        <button
          ref={toggleRef}
          type="button"
          className={[
            'inline-flex size-[44px] items-center justify-center rounded-full transition-colors duration-250 nav:hidden',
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
              <li key={link.href}>
                <a
                  href={link.href}
                  className={linkClass(link.href, 'menu')}
                  aria-current={isCurrent(link.href, currentPath) ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <a href={resumeUrl} className="btn btn-special mt-5" onClick={() => setOpen(false)}>
            Resume
            <DownloadIcon />
          </a>
        </div>
      </div>
    </header>
  );
}
