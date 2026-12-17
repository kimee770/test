"use client";

import Lenis from "lenis";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Page-wide smooth scrolling (the source uses Lenis 1.3) plus a tiny frame
 * scheduler: components subscribe with `useScrollFrame` and receive the
 * current scroll position and viewport size whenever either changes.
 */

export type Frame = { y: number; vw: number; vh: number };
type Listener = (f: Frame) => void;

type Ctx = {
  subscribe: (fn: Listener) => () => void;
  lenis: () => Lenis | null;
};

const ScrollContext = createContext<Ctx | null>(null);

export function ScrollProvider({ children }: { children: ReactNode }) {
  const listeners = useRef(new Set<Listener>());
  const lenisRef = useRef<Lenis | null>(null);
  const [ctx] = useState<Ctx>(() => ({
    subscribe: (fn) => {
      listeners.current.add(fn);
      if (typeof window !== "undefined") fn(frame());
      return () => listeners.current.delete(fn);
    },
    lenis: () => lenisRef.current,
  }));

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = reduce ? null : new Lenis({ autoRaf: false });
    lenisRef.current = lenis;
    document.documentElement.classList.toggle("lenis", !!lenis);

    let last = "";
    let raf = 0;
    const tick = (t: number) => {
      lenis?.raf(t);
      const f = frame();
      const key = `${f.y}|${f.vw}|${f.vh}`;
      if (key !== last) {
        last = key;
        listeners.current.forEach((fn) => fn(f));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, []);

  return <ScrollContext.Provider value={ctx}>{children}</ScrollContext.Provider>;
}

function frame(): Frame {
  return { y: window.scrollY, vw: window.innerWidth, vh: window.innerHeight };
}

export function useScroll() {
  const ctx = useContext(ScrollContext);
  if (!ctx) throw new Error("useScroll must be used inside ScrollProvider");
  return ctx;
}

/** Run `fn` on every scroll/resize frame. `fn` may change between renders. */
export function useScrollFrame(fn: Listener) {
  const { subscribe } = useScroll();
  const ref = useRef(fn);
  useEffect(() => {
    ref.current = fn;
  });
  useEffect(() => subscribe((f) => ref.current(f)), [subscribe]);
}

/** Document-relative top of an element. */
export const docTop = (el: Element) => el.getBoundingClientRect().top + window.scrollY;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const progress = (y: number, start: number, end: number) => clamp((y - start) / (end - start));

export const ease = {
  linear: (t: number) => t,
  power2Out: (t: number) => 1 - (1 - t) ** 2,
  power2In: (t: number) => t * t,
  power3In: (t: number) => t * t * t,
  power2InOut: (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2),
  power3Out: (t: number) => 1 - (1 - t) ** 3,
};

/** Piecewise-linear lookup in a table of [t, value] samples (t ascending in 0..1). */
export function sample(table: readonly (readonly [number, number])[], t: number) {
  if (t <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) {
    const [t1, v1] = table[i];
    if (t <= t1) {
      const [t0, v0] = table[i - 1];
      return lerp(v0, v1, (t - t0) / (t1 - t0));
    }
  }
  return table[table.length - 1][1];
}

/** True once (and while) the element intersects the viewport. */
export function useInView<T extends Element>(rootMargin = "0px") {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin]);
  return [ref, inView] as const;
}
