"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { ASSET, APP_STORE_URL, PLAY_STORE_URL } from "./data";
import { WORDMARK_GLYPHS } from "./icons";

/* ----------------------------------------------------------------------------
 * Wordmark: five glyph SVGs laid out on the source's grid, over a spacer SVG
 * that sets the aspect ratio (1558 x 415).
 * ------------------------------------------------------------------------- */
export function Wordmark({
  tone = "orange",
  glyphStyle,
  glyphRefs,
}: {
  tone?: "orange" | "neutral";
  glyphStyle?: (i: number) => CSSProperties | undefined;
  glyphRefs?: (el: HTMLDivElement | null, i: number) => void;
}) {
  return (
    <span className="_wordmark" data-tone={tone}>
      <div className="glyphs absolute inset-0">
        {WORDMARK_GLYPHS.map((g, i) => (
          <div className="glyph" key={i} style={glyphStyle?.(i)} ref={(el) => glyphRefs?.(el, i)}>
            <svg viewBox={g.viewBox} xmlns="http://www.w3.org/2000/svg">
              {g.paths.map((d, j) => (
                <path d={d} key={j} />
              ))}
            </svg>
          </div>
        ))}
      </div>
      <svg className="spacer" width="1558" height="415" aria-hidden="true" />
    </span>
  );
}

/* ----------------------------------------------------------------------------
 * Split text: one span per character, used by the button label roll-over.
 * ------------------------------------------------------------------------- */
export function SplitChars({ text, clone }: { text: string; clone?: boolean }) {
  return (
    <span data-split-text="" className={clone ? "clone whitespace-nowrap" : "whitespace-nowrap"} aria-hidden={clone || undefined}>
      {[...text].map((c, i) => (
        <span className={c === " " ? "c -space" : "c"} key={i}>
          {c}
        </span>
      ))}
    </span>
  );
}

type ButtonProps = {
  href: string;
  label: string;
  tone?: "neutral" | "orange";
  variant?: "primary" | "outline" | "secondary";
  icon?: ReactNode;
  className?: string;
  external?: boolean;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
};

export function Button({ href, label, tone = "neutral", variant = "primary", icon, className = "", external, onClick }: ButtonProps) {
  return (
    <a
      href={href}
      className={`_button no-tap-highlight ${className}`}
      data-button=""
      data-label="true"
      data-tone={tone}
      data-variant={variant}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      onClick={onClick}
    >
      <div data-button-background="" />
      {icon ? <span className="_icon">{icon}</span> : null}
      <span className="label relative body -book">
        <SplitChars text={label} />
        <SplitChars text={label} clone />
      </span>
    </a>
  );
}

export function AppButton({ store, tone }: { store: "app-store" | "google-play"; tone: "neutral" | "orange" }) {
  return (
    <a
      href={store === "app-store" ? APP_STORE_URL : PLAY_STORE_URL}
      target="_blank"
      rel="noreferrer"
      className="_app-button"
      data-button=""
      data-tone={tone}
      data-variant="outline"
      aria-label="go to mobile app"
    >
      <div data-button-background="" />
      <div className="outline absolute inset-0" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="absolute inset-0" src={`${ASSET}/icons/${store}-${tone}.svg`} alt="App marketplace icon" width={148} height={44} />
    </a>
  );
}

/** Pill tag whose outline is drawn in when it scrolls into view. */
export function Tag({ children }: { children: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.dataset.drawn = "true";
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <span ref={ref} className="_tag relative body-small inline-block" data-tone="orange">
      <div className="outline absolute inset-0" />
      {children}
    </span>
  );
}

/**
 * Muted looping video that only plays while on screen (the source pauses
 * off-screen media and fades it in once it can play).
 */
export function LazyVideo({
  src,
  className,
  poster,
  style,
  width,
  height,
  rootMargin = "100px",
  videoRef,
}: {
  src: string;
  className?: string;
  poster?: string;
  style?: CSSProperties;
  width?: number;
  height?: number;
  rootMargin?: string;
  videoRef?: (el: HTMLVideoElement | null) => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(
      ([e]) => {
        v.dataset.intersecting = String(e.isIntersecting);
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { rootMargin },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [rootMargin]);
  return (
    <video
      ref={(el) => {
        ref.current = el;
        videoRef?.(el);
      }}
      className={className}
      src={src}
      poster={poster}
      style={style}
      width={width}
      height={height}
      loop
      muted
      playsInline
      preload="metadata"
      data-media="video"
    />
  );
}
