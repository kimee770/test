"use client";

import { useEffect, useRef } from "react";
import { ASSET, SNIPPETS, TAGLINES } from "./data";
import { ExchangeIcon, PlusIcon, SendIcon } from "./icons";
import { clamp, docTop, ease, lerp, progress, useScrollFrame } from "./scroll";

/*
 * Measured on jeton.com at 1440x900 (section top T):
 * - title scales 2 -> 0.3 linearly from T-0.1vh to T+1.5vh and fades out at the end;
 * - five app snippets travel (power2.inOut) from the start offsets through
 *   the title to the end offsets over T-0.05vh .. T+1.5vh;
 * - each tagline rises from 100% to 0 (opacity .8 -> 1) during the half
 *   viewport before its sticky row reaches the top.
 */
const SNIPPET_FROM = [
  [-244.06, -213],
  [264.43, -242],
  [424, 232.38],
  [-207, 271],
  [-232, -2.5],
];
const SNIPPET_TO = [
  [352, 315.5],
  [-375.5, 315],
  [-409, -157],
  [166.5, -277.5],
  [591.5, 11.5],
];
/** Pointer parallax strength per snippet (px at the viewport edge). */
const PARALLAX = [
  [-24, -40],
  [20, -12],
  [18, -24],
  [0, 0],
  [-24, -24],
];

const ICONS = { plus: PlusIcon, send: SendIcon, exchange: ExchangeIcon };

export function HeroIntroduction() {
  const section = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const snippetEls = useRef<(HTMLDivElement | null)[]>([]);
  const liEls = useRef<(HTMLLIElement | null)[]>([]);
  const tagEls = useRef<(HTMLLIElement | null)[]>([]);
  const tagTops = useRef<number[]>([]);

  // Natural (unstuck) top of each sticky tagline row.
  useEffect(() => {
    const measure = () => {
      tagTops.current = tagEls.current.map((li) => {
        if (!li) return 0;
        const prev = li.style.position;
        li.style.position = "relative";
        const t = docTop(li);
        li.style.position = prev;
        return t;
      });
    };
    measure();
    window.addEventListener("resize", measure);
    const t = setTimeout(measure, 600);
    return () => {
      window.removeEventListener("resize", measure);
      clearTimeout(t);
    };
  }, []);

  // Pointer parallax on the snippet wrappers.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      liEls.current.forEach((li, i) => {
        if (li) li.style.transform = `translate(${(PARALLAX[i][0] * nx * 2).toFixed(2)}px, ${(PARALLAX[i][1] * ny * 2).toFixed(2)}px)`;
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useScrollFrame(({ y, vw, vh }) => {
    const el = section.current;
    if (!el) return;
    const T = docTop(el);
    const start = T - 0.1 * vh;
    const end = T + 1.5 * vh;

    if (title.current) {
      const s = lerp(2, 0.3, progress(y, start, end));
      const o = 1 - progress(y, T + 1.15 * vh, T + 1.3 * vh);
      title.current.style.transform = `scale(${s.toFixed(4)})`;
      title.current.style.opacity = String(o);
    }

    const sx = vw / 1440;
    const sy = vh / 900;
    const p = ease.power2InOut(progress(y, T - 0.05 * vh, end));
    const visible = y > T - 0.05 * vh;
    snippetEls.current.forEach((s, i) => {
      if (!s) return;
      const x = lerp(SNIPPET_FROM[i][0], SNIPPET_TO[i][0], p) * sx;
      const yy = lerp(SNIPPET_FROM[i][1], SNIPPET_TO[i][1], p) * sy;
      s.style.transform = `translate(${x.toFixed(2)}px, ${yy.toFixed(2)}px)`;
      s.style.opacity = visible ? "1" : "0";
    });

    tagEls.current.forEach((li, i) => {
      const div = li?.firstElementChild as HTMLElement | null;
      const top = tagTops.current[i];
      if (!div || top === undefined) return;
      const t = clamp(progress(y, top - 0.5 * vh, top));
      div.style.transform = t >= 1 ? "translate(0px, 0px)" : `translate(0%, ${((1 - t) * 100).toFixed(3)}%)`;
      div.style.opacity = String(lerp(0.8, 1, t));
    });
  });

  return (
    <section ref={section} className="_hero-introduction">
      <header className="relative">
        <div className="sticky-slot">
          <div className="title h-full flex place-center text-center overflow-hidden">
            <h2 ref={title} className="-medium relative whitespace-pre-line" style={{ transform: "scale(2)" }}>
              {"Unify your\nfinances"}
            </h2>
          </div>
          <ul className="snippets absolute inset-0">
            {SNIPPETS.map((s, i) => (
              <li key={s.src} ref={(el) => void (liEls.current[i] = el)}>
                <div className="snippet ~t" ref={(el) => void (snippetEls.current[i] = el)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${ASSET}/images/snippets/${s.src}`} width={s.w} height={s.h} alt={s.alt} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </header>
      <main>
        <ul className="taglines flex flex-col items-center title-2 no-select" style={{ "--items": TAGLINES.length } as React.CSSProperties}>
          {TAGLINES.map((t, i) => {
            const Icon = ICONS[t.icon];
            return (
              <li
                key={t.label}
                ref={(el) => void (tagEls.current[i] = el)}
                style={{ "--color": t.color, "--index": i } as React.CSSProperties}
              >
                <div className="flex gap-20 items-center" style={{ transform: "translate(0%, 100%)", opacity: 0.8 }}>
                  <div className="icon-card grid place-center br-24-12">
                    <span className="_icon">
                      <Icon />
                    </span>
                  </div>
                  <h3 className="-medium">{t.label}</h3>
                </div>
              </li>
            );
          })}
          <li aria-hidden="true" />
        </ul>
      </main>
    </section>
  );
}
