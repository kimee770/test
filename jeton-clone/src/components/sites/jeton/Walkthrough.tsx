"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ASSET, WALKTHROUGH_FEATURES, WALKTHROUGH_STEPS } from "./data";
import { RestartIcon } from "./icons";
import { SplitChars } from "./primitives";
import { docTop, useScroll } from "./scroll";

/*
 * On jeton.com this section is time-driven: while it is on screen the five
 * slide videos play one after another (the stepper ring shows progress),
 * text reveals follow the active step, and "Restart" appears at the end.
 * When scrolling comes to rest close to the section, the page snaps to it.
 */
export function Walkthrough() {
  const section = useRef<HTMLElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const backdrop = useRef<HTMLVideoElement>(null);
  const rings = useRef<(SVGSVGElement | null)[]>([]);
  const labels = useRef<(HTMLDivElement | null)[]>([]);
  const [step, setStep] = useState(0);
  const [revealedStep, setRevealedStep] = useState(-1); // step whose mid-step reveal has fired
  const [done, setDone] = useState(false);
  const [inView, setInView] = useState(false);
  const [widths, setWidths] = useState<number[]>([]);
  const { lenis } = useScroll();

  useEffect(() => {
    setWidths(labels.current.map((l) => (l ? l.scrollWidth : 0)));
  }, []);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.intersectionRatio > 0.5), { threshold: [0, 0.5, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Play the active step's video while visible.
  useEffect(() => {
    const v = videos.current[step];
    videos.current.forEach((o, i) => {
      if (o && i !== step) o.pause();
    });
    if (!v) return;
    if (inView && !done) v.play().catch(() => {});
    else v.pause();
  }, [step, inView, done]);

  // Reveal timings inside a step.
  useEffect(() => {
    const t = setTimeout(() => setRevealedStep(step), step === 0 ? 2300 : 250);
    return () => clearTimeout(t);
  }, [step]);

  // Keep the blurred backdrop on the active slide.
  useEffect(() => {
    const b = backdrop.current;
    if (!b) return;
    b.src = `${ASSET}/videos/${WALKTHROUGH_STEPS[step].video}`;
    b.load();
  }, [step]);

  // Progress ring + backdrop sync.
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const v = videos.current[step];
      if (v && v.duration) {
        const p = v.currentTime / v.duration;
        rings.current[step]?.style.setProperty("--p", p.toFixed(4));
        const b = backdrop.current;
        if (b && Math.abs(b.currentTime - v.currentTime) > 0.15) b.currentTime = v.currentTime;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [step]);

  // Snap into place when scrolling rests near the section.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const el = section.current;
        const l = lenis();
        if (!el || !l || l.isScrolling) return;
        const top = docTop(el);
        const d = window.scrollY - top;
        if (d !== 0 && Math.abs(d) < window.innerHeight * 0.3) l.scrollTo(top, { duration: 0.8 });
      }, 180);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearTimeout(timer);
    };
  }, [lenis]);

  const goTo = (i: number) => {
    const v = videos.current[i];
    if (v) v.currentTime = 0;
    rings.current.forEach((r, j) => r?.style.setProperty("--p", j < i ? "1" : "0"));
    setDone(false);
    setStep(i);
  };

  const onEnded = (i: number) => {
    if (i !== step) return;
    if (i < WALKTHROUGH_STEPS.length - 1) goTo(i + 1);
    else setDone(true);
  };

  const phase = revealedStep === step ? 1 : 0;
  const shown = (cond: boolean) => (cond ? { "data-shown": "" } : {});

  return (
    <section ref={section} className="_jeton-walkthrough w-full background-orange">
      <div className="absolute inset-0 grid place-center overflow-hidden">
        <div className="_video-backdrop" aria-hidden="true">
          <video ref={backdrop} style={{ "--crop": 0.08333333333333333 } as CSSProperties} muted playsInline preload="metadata" tabIndex={-1} />
        </div>
        <div className="slides relative grid place-center">
          {WALKTHROUGH_STEPS.map((s, i) => (
            <video
              key={s.video}
              ref={(el) => void (videos.current[i] = el)}
              width={1080}
              height={1080}
              muted
              playsInline
              preload="auto"
              aria-hidden="true"
              src={`${ASSET}/videos/${s.video}`}
              data-active={i === step || undefined}
              onEnded={() => onEnded(i)}
            />
          ))}
        </div>
      </div>

      <article data-step="1" data-active={step === 0 || undefined}>
        <div className="heading title-3 xs-title-5 text-center reveal" {...shown(step === 0 && phase === 0)}>
          <p>All currencies</p>
        </div>
        <div className="heading title-3 xs-title-5 text-center reveal" {...shown(step === 0 && phase === 1)}>
          <p>One App</p>
        </div>
        <Feature f={WALKTHROUGH_FEATURES[0]} on={step === 0 && phase === 1} />
      </article>
      {WALKTHROUGH_FEATURES.slice(1).map((f) => (
        <article key={f.step} data-step={f.step} data-active={step === f.step - 1 || undefined}>
          <Feature f={f} on={step === f.step - 1 && phase === 1} />
        </article>
      ))}
      <article data-step="5" data-active={step === 4 || undefined}>
        {(["left", "right", "center"] as const).map((pos) => (
          <div key={pos} className="subheading title-5 xs-subhead-1 reveal" data-position={pos} {...shown(step === 4 && phase === 1)}>
            <p className="grow">{pos === "left" ? "Simple" : pos === "right" ? "fast & safe" : "Simple, fast & safe"}</p>
          </div>
        ))}
      </article>

      <div className="stepper">
        <ul className="_stepper body-small flex gap-16 color-white">
          {WALKTHROUGH_STEPS.map((s, i) => (
            <li key={s.label}>
              <button className="shrink-0" data-hitarea="" data-active={i === step} onClick={() => goTo(i)} aria-label={`Step ${i + 1}: ${s.label}`}>
                <div className="flex items-baseline">
                  <div className="index -book flex place-center">
                    <svg ref={(el) => void (rings.current[i] = el)} className="absolute inset-0" viewBox="0 0 24 24" fill="none" style={{ "--p": 0 } as CSSProperties}>
                      <circle cx="12" cy="12" r="12" />
                      <circle cx="12" cy="12" r="12" />
                    </svg>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <div className="label -medium" style={{ "--w": widths[i] ? `${widths[i]}px` : "auto" } as CSSProperties}>
                    <div className="pl-8" ref={(el) => void (labels.current[i] = el)}>
                      {s.label}
                    </div>
                  </div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="restart" {...shown(done)}>
        <button
          className="_button no-tap-highlight"
          data-button=""
          data-label="true"
          data-tone="neutral"
          data-variant="outline"
          tabIndex={done ? 0 : -1}
          onClick={() => goTo(0)}
        >
          <div data-button-background="" />
          <span className="_icon">
            <RestartIcon />
          </span>
          <span className="label relative body -book">
            <SplitChars text="Restart" />
            <SplitChars text="Restart" clone />
          </span>
        </button>
      </div>
    </section>
  );
}

function Feature({ f, on }: { f: (typeof WALKTHROUGH_FEATURES)[number]; on: boolean }) {
  const s = on ? { "data-shown": "" } : {};
  return (
    <div className="feature" data-position={f.position}>
      <div className="divider" {...s} />
      <p className="title subhead-1 xs-subhead-2 mb-8 reveal" {...s}>
        {f.title}
      </p>
      <p className="text body reveal" {...s}>
        {f.text}
      </p>
    </div>
  );
}
