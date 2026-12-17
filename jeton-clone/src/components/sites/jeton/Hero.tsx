"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ASSET } from "./data";
import { AppButton } from "./primitives";
import { ease, progress, useScroll, useScrollFrame } from "./scroll";

const TITLE = "One app for all needs";

/** Headline split into words/characters so each character can rise in. */
function SplitTitle({ text }: { text: string }) {
  let i = 0;
  const words = text.split(" ");
  return (
    <span data-split-text="" data-clip="chars" aria-label={text}>
      <div className="l" aria-hidden="true">
        {words.map((w, wi) => (
          <span className="w" key={wi}>
            {[...(wi < words.length - 1 ? `${w} ` : w)].map((c, ci) => (
              <span className="c" key={ci}>
                <span className="f ~t" style={{ "--i": i++ } as CSSProperties}>
                  {c === " " ? "\u00a0" : c}
                </span>
              </span>
            ))}
          </span>
        ))}
      </div>
    </span>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const bg = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const { lenis } = useScroll();

  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // The video can finish buffering before hydration attaches onCanPlay.
    const v = video.current;
    if (v && v.readyState >= 3) setVideoReady(true);
    const t = requestAnimationFrame(() => setLoaded(true));
    return () => cancelAnimationFrame(t);
  }, []);

  // Background drifts down 15% (power2.out) while the hero scrolls away.
  useScrollFrame(({ y }) => {
    const el = ref.current;
    if (!el || !bg.current) return;
    const p = ease.power2Out(progress(y, 0, el.offsetHeight));
    bg.current.style.transform = `translate(0%, ${(p * 15).toFixed(4)}%) scale(1.1)`;
  });

  const scrollDown = () => {
    const h = ref.current?.offsetHeight ?? window.innerHeight;
    const l = lenis();
    if (l) l.scrollTo(h);
    else window.scrollTo({ top: h, behavior: "smooth" });
  };

  return (
    <header
      ref={ref}
      className="_common-header"
      data-layout="full"
      data-video-ready={videoReady || undefined}
      data-loaded={loaded || undefined}
    >
      <div ref={bg} className="background absolute inset-0 overflow-hidden background-orange" style={{ transform: "scale(1.1)" }}>
        <video
          ref={video}
          className="_video-asset h-full w-full object-cover"
          src={`${ASSET}/videos/hero.mp4`}
          poster={`${ASSET}/images/hero-poster.jpg`}
          width={3840}
          height={2160}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          onCanPlay={() => setVideoReady(true)}
        />
      </div>
      <div className="g-row main-row color-white relative">
        <div className="g-col xxl-8 md-9 sm-12 xs-16 flex flex-col justify-end">
          <h1 className="title-2 -medium">
            <SplitTitle text={TITLE} />
          </h1>
        </div>
        <div className="g-col xxl-4 xxl-offset-3 md-6 md-offset-1 sm-8 sm-offset-0 xs-16 flex flex-col justify-end mb-12">
          <p className="subhead-2 -medium">Single account for all your payments.</p>
          <div className="flex flex-wrap gap-24 mt-32">
            <AppButton store="app-store" tone="neutral" />
            <AppButton store="google-play" tone="neutral" />
          </div>
        </div>
      </div>
      <button className="_scroll-hint caption absolute" onClick={scrollDown}>
        <div className="flex items-center">
          <span className="_coin-drop grid-stack" data-tone="neutral">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} />
            ))}
          </span>
          <span>Scroll</span>
        </div>
      </button>
    </header>
  );
}
