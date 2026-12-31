"use client";

import { useEffect, useRef, useState } from "react";
import { SCENES, type SceneName } from "@/lib/scenes";

interface Step {
  label: string;
  text: string;
}

export function Chapter({ scene, title, steps }: { scene: SceneName; title: string; steps: Step[] }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [step, setStep] = useState(0);
  const [late, setLate] = useState(false);

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!el || !cv || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let shown = -1;

    const goal = () => {
      if (still) return 0.4;
      const rect = el.getBoundingClientRect();
      return Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height - window.innerHeight)));
    };
    const paint = () => {
      const { clientWidth: w, clientHeight: h } = cv;
      if (!w || !h) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      if (cv.width !== Math.round(w * ratio) || cv.height !== Math.round(h * ratio)) {
        cv.width = Math.round(w * ratio);
        cv.height = Math.round(h * ratio);
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      SCENES[scene](ctx, w, h, shown);
      el.style.setProperty("--p", shown.toFixed(4));
      setStep(Math.min(2, Math.floor(shown * 3)));
      setLate(shown > 0.42);
    };
    // 휠의 끊긴 움직임을 부드럽게 따라가되, 멀리 건너뛰면 바로 맞춘다.
    const tick = () => {
      const rest = goal() - shown;
      if (shown < 0 || Math.abs(rest) > 0.6 || Math.abs(rest) < 0.0008) {
        shown = goal();
        paint();
        return;
      }
      shown += rest * 0.2;
      paint();
      frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      cancelAnimationFrame(frame);
      const rect = el.getBoundingClientRect();
      const near = rect.top < window.innerHeight && rect.bottom > 0;
      if (near || shown !== goal()) frame = requestAnimationFrame(tick);
    };
    const resize = new ResizeObserver(() => {
      shown = goal();
      paint();
    });
    resize.observe(cv);
    window.addEventListener("scroll", wake, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", wake);
    };
  }, [scene]);

  return (
    <section ref={root} className={`chapter chapter-${scene}`} data-late={late}>
      <div className="stage">
        <canvas ref={canvas} aria-hidden="true" />
        <h2><span>{title}</span></h2>
        <ol>
          {steps.map((s, i) => (
            <li key={s.label} data-on={i === step}>
              <strong>{s.label}</strong>
              <span>{s.text}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
