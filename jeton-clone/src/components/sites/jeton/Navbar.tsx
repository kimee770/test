"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ASSET, AUTH, LANGUAGES, MENU, ext, type AuthPanel } from "./data";
import { ArrowRightIcon, ArrowUpRightIcon, ChevronIcon, ChevronSmIcon } from "./icons";
import { SplitChars, Wordmark } from "./primitives";
import { useScroll, useScrollFrame } from "./scroll";

/* -------------------------------------------------------------------------- */
/* Dropdown state: click to toggle, close on outside click or Escape.          */
/* -------------------------------------------------------------------------- */
function useDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return { open, setOpen, ref };
}

function LanguageSelect() {
  const { open, setOpen, ref } = useDropdown();
  return (
    <div ref={ref} className="_dropdown _language-select" aria-expanded={open} role="button" data-hydrated="true">
      <button
        className="lang-trigger"
        data-button=""
        data-tone="orange"
        data-variant="outline"
        data-expanded={open}
        aria-haspopup="listbox"
        aria-label="Language: English"
        onClick={() => setOpen(!open)}
      >
        <div data-button-background="" />
        <span className="fi fi-gb lang-flag" />
        <span className="lang-code body -book">EN</span>
        <span className="_icon lang-chevron">
          <ChevronIcon />
        </span>
      </button>
      <div className="overlay-container absolute mt-10" inert={!open}>
        <div className="overlay">
          <div className="dropdown-overlay-list">
            {LANGUAGES.map((l) => (
              // Only the English homepage is cloned; other locales open on the source site.
              <a key={l.code} href={l.code === "en" ? "/" : ext(`/${l.code}`)} data-locale={l.code} onClick={() => setOpen(false)}>
                <div className="_toggle-button" data-toggled={l.code === "en"}>
                  <div className="background absolute inset-0" />
                  <span className="relative body -book h-full flex items-center justify-between no-select cursor-pointer whitespace-nowrap">
                    <span className="lang-option">
                      <span className={`lang-flag fi fi-${l.flag}`} /> {l.label}
                    </span>
                    <span className="_icon checkmark shrink-0">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                        <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="1.5" />
                      </svg>
                    </span>
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
        <div className="overlay-fade absolute inset-0" inert />
      </div>
    </div>
  );
}

function AuthDropdown({ panel }: { panel: AuthPanel }) {
  const { open, setOpen, ref } = useDropdown();
  const isLogin = panel.trigger === "Login";
  return (
    <div ref={ref} className="_dropdown _nav-auth-dropdown" aria-expanded={open} role="button" data-hydrated="true">
      <a
        className="_button no-tap-highlight nav-auth-trigger"
        data-button=""
        data-label="true"
        data-tone="neutral"
        data-variant={panel.variant}
        href={ext(panel.href)}
        aria-haspopup="menu"
        onClick={(e) => {
          e.preventDefault();
          setOpen(!open);
        }}
      >
        <div data-button-background="" />
        <span className="_icon">
          <ChevronIcon />
        </span>
        <span className="label relative body -book">
          <SplitChars text={panel.trigger} />
          <SplitChars text={panel.trigger} clone />
        </span>
      </a>
      <div className="overlay-container absolute mt-10" inert={!open}>
        <div className="overlay">
          <div className="nav-auth-panel">
            <p className="nav-auth-cap caption -medium uppercase">{panel.caption}</p>
            <div className="dropdown-overlay-list">
              {panel.items.map((it) => (
                <a
                  key={it.href}
                  href={ext(it.href)}
                  className={`nav-auth-item -${it.kind}`}
                  title={isLogin ? "Opens in a separate sign-in window" : undefined}
                >
                  <span className="nav-auth-item-bg absolute inset-0" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="nav-auth-art" src={`${ASSET}/images/${it.art}`} alt="" />
                  <span className="nav-auth-text">
                    <span className="nav-auth-title body -book">{it.title}</span>
                    <span className="nav-auth-sub body-small">{it.sub}</span>
                  </span>
                  <span className="_icon nav-auth-go">{isLogin ? <ArrowUpRightIcon /> : <ArrowRightIcon />}</span>
                </a>
              ))}
            </div>
            <p className="nav-auth-note caption">{panel.note}</p>
          </div>
        </div>
        <div className="overlay-fade absolute inset-0" inert />
      </div>
    </div>
  );
}

function Ctas() {
  return (
    <>
      <LanguageSelect />
      <div className="nav-auth flex">
        {AUTH.map((p) => (
          <AuthDropdown panel={p} key={p.trigger} />
        ))}
      </div>
    </>
  );
}

function HomeLink() {
  return (
    <Link aria-current="page" href="/" className="-active -exact homepage-link relative overflow-hidden" aria-label="Homepage">
      <Wordmark tone="neutral" />
    </Link>
  );
}

/* -------------------------------------------------------------------------- */
/* Desktop (>= 1290px): top bar with Personal / Business / Company drawers.   */
/* -------------------------------------------------------------------------- */
function DrawerMenu({ scrolled }: { scrolled: boolean }) {
  const [active, setActive] = useState<number | null>(null);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (active === null) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setActive(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setActive(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [active]);

  return (
    <nav ref={ref} className="_menu" data-variant="drawers" data-scrolled={scrolled || undefined} onMouseLeave={() => setActive(null)}>
      <ul className="menu-bar gap-2">
        {MENU.map((g, i) => (
          <li key={g.label} onMouseEnter={() => setActive(i)}>
            <button
              className="_menu-button body-small -book"
              data-active="false"
              data-action="expand"
              aria-expanded={active === i}
              onClick={() => setActive(active === i ? null : i)}
            >
              <div className="background absolute inset-0" />
              <div>{g.label}</div>
              <span className="_icon -sm">
                <ChevronSmIcon />
              </span>
            </button>
            <div className="_menu-drawer" data-open={active === i || undefined}>
              <div className="slot">
                <p className="caption-row body-small">{g.label}</p>
                <ul className="tiles">
                  {g.links.map((l) => (
                    <li key={l.href}>
                      <a href={ext(l.href)} className="link" tabIndex={active === i ? 0 : -1}>
                        <span className="thumbnail">
                          <div className="_menu-page-thumbnail" data-size="large">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={`${ASSET}/images/menu/${l.thumb}`} width={200} height={200} alt="" className="absolute inset-0 object-cover" />
                          </div>
                        </span>
                        <span className="label body -book">
                          <span>{l.label}</span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/* -------------------------------------------------------------------------- */
/* Below 1290px: round menu button opening a full-height orange sheet.        */
/* -------------------------------------------------------------------------- */
function OverlayMenu({ scrolled }: { scrolled: boolean }) {
  const [open, setOpen] = useState(false);
  const { lenis } = useScroll();
  useEffect(() => {
    const l = lenis();
    if (open) l?.stop();
    else l?.start();
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, lenis]);

  return (
    <nav className="_menu" data-variant="overlay" data-expanded={open} data-scrolled={scrolled || undefined}>
      <button className="menu-bar" aria-expanded={open} aria-controls="jeton-menu" aria-label="Menu" onClick={() => setOpen(!open)}>
        <span className="_menu-button body-small -book" data-active="false">
          <div className="background absolute inset-0" />
          <span className="_icon shrink-0">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M5 9.5h14" style={{ transformOrigin: "12px 12px" }} />
              <path d="M5 14.5h14" style={{ transformOrigin: "12px 12px" }} />
            </svg>
          </span>
        </span>
      </button>
      <div className="shade fixed inset-0 background-black" style={{ opacity: open ? 0.33 : 0, pointerEvents: "none" }} inert />
      <div id="jeton-menu" className="menu-overlay" inert={!open} data-motion="" data-open={open || undefined}>
        <div className="background absolute inset-0 background-orange" />
        <main className="h-full overflow-hidden">
          <div className="main-slot h-full">
            <div className="sheet-head">
              <div className="_navbar">
                <div className="g-row-full flex items-center">
                  <HomeLink />
                </div>
              </div>
              <div className="ctas flex">
                <Ctas />
              </div>
            </div>
            <ul className="list-container scroll relative" data-lenis-prevent="">
              <li className="relative">
                <Link aria-current="page" href="/" className="-active -exact menu-link" onClick={() => setOpen(false)}>
                  <MenuThumb src="homepage.png" />
                  <div className="label">
                    <div className="flex items-center">
                      <span>Homepage</span>
                    </div>
                  </div>
                </Link>
              </li>
              {MENU.map((g) => (
                <li className="relative" key={g.label}>
                  <div className="divider absolute top-0 opacity-10" />
                  <div className="overflow-hidden body -book opacity-50 mb-8">{g.label}</div>
                  <ul>
                    {g.links.map((l) => (
                      <li key={l.href}>
                        <a href={ext(l.href)} className="menu-link">
                          <MenuThumb src={l.thumb} />
                          <div className="label">
                            <div className="flex items-center">
                              <span>{l.label}</span>
                            </div>
                          </div>
                        </a>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
            <div className="scroll-fade" />
          </div>
        </main>
      </div>
    </nav>
  );
}

function MenuThumb({ src }: { src: string }) {
  return (
    <div className="page-thumbnail">
      <div className="_menu-page-thumbnail" data-size="small">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${ASSET}/images/menu/${src}`} width={96} height={96} alt="" className="absolute inset-0 object-cover" />
      </div>
    </div>
  );
}

function useIsWide() {
  const [wide, setWide] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1290px)");
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return wide;
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const wide = useIsWide();
  useScrollFrame(({ y }) => setScrolled(y > 20));

  return (
    <>
      <nav className="_navbar" data-scrolled={scrolled || undefined}>
        <div className="g-row-full flex items-center justify-between">
          <HomeLink />
          <div className="lang-cta-wrapper flex items-center gap-12">
            <Ctas />
          </div>
        </div>
      </nav>
      {wide ? <DrawerMenu scrolled={scrolled} /> : <OverlayMenu scrolled={scrolled} />}
    </>
  );
}
