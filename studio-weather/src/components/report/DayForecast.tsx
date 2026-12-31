"use client";

import { useEffect, useRef, useState } from "react";
import { STAGES } from "@/lib/data";

const PINNED = "(min-width: 1001px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)";

/** 넓은 화면에서는 섹션이 고정되고 스크롤이 단계를 넘긴다. 좁은 화면에서는 눌러서 고른다. */
export function DayForecast({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const stage = STAGES[index];

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const query = window.matchMedia(PINNED);
    const follow = () => {
      if (!query.matches) return;
      const rect = el.getBoundingClientRect();
      const t = -rect.top / Math.max(1, rect.height - window.innerHeight);
      setIndex(Math.min(STAGES.length - 1, Math.max(0, Math.floor(t * STAGES.length))));
    };
    follow();
    window.addEventListener("scroll", follow, { passive: true });
    return () => window.removeEventListener("scroll", follow);
  }, []);

  const choose = (i: number) => {
    const el = root.current;
    if (!el || !window.matchMedia(PINNED).matches) {
      setIndex(i);
      return;
    }
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + ((i + 0.5) / STAGES.length) * (el.offsetHeight - window.innerHeight), behavior: "smooth" });
  };

  return (
    <section ref={root} className="night" id="day">
      <div className="night-stage">
        {children}
        <div className="day" data-cue="">
          <div className="hours" role="group" aria-label="작업 단계 선택">
            {STAGES.map((s, i) => (
              <button
                key={s.name}
                type="button"
                aria-pressed={i === index}
                onClick={() => choose(i)}
                style={{ "--heat": s.heat, "--i": i } as React.CSSProperties}
              >
                <span className="hour-name">{s.name}</span>
                <span className="tube" aria-hidden="true"><i /></span>
                <span className="hour-value">{s.heat}°</span>
              </button>
            ))}
          </div>
          <div className="briefing" key={stage.name}>
            <h3>{stage.name}</h3>
            <dl>
              <div>
                <dt>기계가 맡는 일</dt>
                <dd>{stage.machine}</dd>
              </div>
              <div>
                <dt>손에 남는 일</dt>
                <dd>{stage.hand}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
