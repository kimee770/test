"use client";

import { useEffect, useRef, useState } from "react";
import { ASSET, BADGES, FOOTER_LINKS, LANGUAGES, LEGAL, PARTNERS, ext } from "./data";
import { ChevronIcon, FacebookIcon, InstagramIcon, PlusIcon, XIcon } from "./icons";
import { AppButton, Wordmark } from "./primitives";
import { docTop, ease, progress, useScrollFrame } from "./scroll";

function LinkGroup({ group, collapsible }: { group: (typeof FOOTER_LINKS)[number]; collapsible: boolean }) {
  const [open, setOpen] = useState(false);
  const expanded = !collapsible || open;
  return (
    <div className="_accordion" data-motion="false">
      <button className="w-full" aria-expanded={expanded} disabled={!collapsible} onClick={() => setOpen(!open)}>
        <div className="link-group-header opacity-50 w-full flex items-center justify-between">
          <span>{group.label}</span>
          <span className="_icon shrink-0">
            <PlusIcon />
          </span>
        </div>
      </button>
      {/* jeton.com keeps the link lists visible on mobile (height: auto !important); only the icon toggles. */}
      <div className="accordion-content">
        <ul>
          {group.links.map((l) => (
            <li key={l.label}>
              <a href={ext(l.href)} className="footer-link" target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function FooterLanguage() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);
  return (
    <div ref={ref} className="_dropdown _language-select" aria-expanded={open} data-hydrated="true">
      <button className="lang-trigger" data-button="" data-tone="orange" data-variant="outline" data-expanded={open} onClick={() => setOpen(!open)} aria-label="Language: English">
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
              <a key={l.code} href={l.code === "en" ? "/" : ext(`/${l.code}`)} data-locale={l.code}>
                <div className="_toggle-button" data-toggled={l.code === "en"}>
                  <div className="background absolute inset-0" />
                  <span className="relative body -book h-full flex items-center justify-between no-select cursor-pointer whitespace-nowrap">
                    <span className="lang-option">
                      <span className={`lang-flag fi fi-${l.flag}`} /> {l.label}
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

export function Footer() {
  const footer = useRef<HTMLElement>(null);
  const glyphs = useRef<(HTMLDivElement | null)[]>([]);
  const [collapsible, setCollapsible] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const on = () => setCollapsible(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // Wordmark letters rise into place one after another (sampled on jeton.com).
  useScrollFrame(({ y, vw }) => {
    const f = footer.current;
    if (!f) return;
    const start = docTop(f) - 282;
    const k = vw / 1440;
    glyphs.current.forEach((g, i) => {
      if (!g) return;
      const s = start + i * 26;
      const p = ease.power2Out(progress(y, s, s + 525));
      g.style.transform = p >= 1 ? "translate(0px, 0px)" : `translate(${(-20 * k * (1 - p)).toFixed(3)}px, ${(286.4 * k * (1 - p)).toFixed(3)}px)`;
    });
  });

  return (
    <footer ref={footer} className="_footer g-row-full color-orange -book">
      <ul className="links mt-80-32 g-row-full body color-orange">
        {FOOTER_LINKS.map((g) => (
          <li key={g.label}>
            <LinkGroup group={g} collapsible={collapsible} />
          </li>
        ))}
      </ul>
      <div className="externals mt-80-32 g-row-full flex flex-wrap gap-24 justify-between items-center">
        <div className="flex gap-24">
          <AppButton store="google-play" tone="orange" />
          <AppButton store="app-store" tone="orange" />
        </div>
        <ul className="certifications relative flex justify-center gap-32-16">
          {BADGES.map((b) => (
            <li className="grid place-center" key={b.src}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${ASSET}/images/badges/${b.src}`} width={b.w} height={128} alt={b.alt} loading="lazy" />
            </li>
          ))}
        </ul>
        <div className="socials flex">
          {[
            { href: "https://www.instagram.com/jetonpayments", label: "instagram", Icon: InstagramIcon },
            { href: "https://www.facebook.com/jetonpayments", label: "facebook", Icon: FacebookIcon },
            { href: "https://twitter.com/jetonpayments", label: "x", Icon: XIcon },
          ].map(({ href, label, Icon }) => (
            <a key={label} href={href} target="_blank" rel="noreferrer" className="_circle-button" aria-label={label}>
              <div className="bg absolute inset-0" />
              <span className="_icon">
                <Icon />
              </span>
            </a>
          ))}
        </div>
      </div>
      <div className="divider mt-24-16 g-row-full opacity-10 background-orange" />
      <div className="mt-24-16 g-row-full flex justify-between items-center">
        <FooterLanguage />
        <a className="footer-link" href="https://burocratik.com" target="_blank" rel="noreferrer">
          Made by Büro
        </a>
      </div>
      <div className="wordmark relative mt-32 g-row-full">
        <Wordmark
          tone="orange"
          glyphRefs={(el, i) => void (glyphs.current[i] = el)}
          glyphStyle={() => ({ transform: "translate(-20px, 286.4px)" })}
        />
      </div>
      <p className="mt-96-32 opacity-50 color-orange caption">{LEGAL}</p>
      <div className="mt-32 bottom-cards justify-center" data-count={PARTNERS.length}>
        {PARTNERS.map((p) => (
          <div className="_partnership-card flex br-20-16" key={p.alt}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${ASSET}/images/partners/${p.bg}`} width={p.bgW} height={p.bgH} alt={`${p.alt} background`} className="background absolute inset-0 object-cover" loading="lazy" />
            <div className="gradient absolute inset-0" style={{ "--background-color": p.color } as React.CSSProperties} />
            <span className="status absolute body-small -book color-orange-900 background-white px-16 py-6 br-32">Past partnership</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${ASSET}/images/partners/${p.badge}`} width={p.badgeW} height={p.badgeH} alt={`${p.alt} badge`} className="badge relative" loading="lazy" />
          </div>
        ))}
      </div>
    </footer>
  );
}
