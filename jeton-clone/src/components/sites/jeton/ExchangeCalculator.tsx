"use client";

import { useEffect, useRef, useState } from "react";
import { CURRENCIES, type Currency } from "./currencies";
import { ASSET } from "./data";
import { CurrencyChevronIcon, SwapIcon } from "./icons";
import { Tag } from "./primitives";

const flag = (code: string) => `${ASSET}/flags/${code.toLowerCase()}.svg`;
const byCode = (code: string) => CURRENCIES.find((c) => c.code === code) as Currency;

/** Source rounds converted amounts up to cents and drops trailing zeros, with a decimal comma. */
function format(v: number) {
  const r = Math.ceil(v * 100 - 1e-9) / 100;
  return String(Number(r.toFixed(2))).replace(".", ",");
}

function CurrencySelect({ value, onChange }: { value: string; onChange: (code: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="_dropdown _currency-select" aria-expanded={open} data-hydrated="true">
      <button data-expanded={open} className="flex items-center justify-between gap-32 br-16" onClick={() => setOpen(!open)} aria-haspopup="listbox">
        <div className="background absolute inset-0 br-inherit" />
        <div className="label relative flex gap-8 items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="currency-icon" src={flag(value)} alt="selected currency icon" />
          <span className="body -book uppercase">{value}</span>
        </div>
        <span className="_icon chevron br-full">
          <CurrencyChevronIcon />
        </span>
      </button>
      <div className="overlay-container absolute mt-10" inert={!open}>
        <div className="overlay" data-lenis-prevent="">
          <ul className="dropdown-overlay-list" role="listbox">
            {CURRENCIES.map((c) => (
              <li key={c.code} role="option" aria-selected={c.code === value}>
                <div className="_toggle-button" data-toggled={c.code === value}>
                  <div className="background absolute inset-0" />
                  <label className="relative body -book h-full flex items-center justify-between no-select cursor-pointer whitespace-nowrap">
                    <input
                      type="checkbox"
                      className="hide-input"
                      value={c.code}
                      checked={c.code === value}
                      onChange={() => {
                        onChange(c.code);
                        setOpen(false);
                      }}
                    />
                    <div className="flex items-center gap-16">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img className="currency-icon" src={flag(c.code)} alt={`${c.name} icon`} loading="lazy" />
                      <div>
                        <div className="body -book uppercase">{c.code}</div>
                        <div className="body-small opacity-65">{c.name}</div>
                      </div>
                    </div>
                  </label>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="overlay-fade absolute inset-0" inert />
      </div>
    </div>
  );
}

export function ExchangeCalculator() {
  const [from, setFrom] = useState("EUR");
  const [to, setTo] = useState("GBP");
  const [amount, setAmount] = useState("10");
  const [swapped, setSwapped] = useState(false);
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  const n = Math.min(100000, Math.max(0, Number(amount) || 0));
  const result = (n / byCode(from).rate) * byCode(to).rate;

  useFlagRain(section, canvas);

  return (
    <section ref={section} className="_currency-exchange-calculator flex flex-col items-center color-orange no-select">
      <canvas ref={canvas} className="absolute inset-0" />
      <div className="w-cols-10 xs-w-cols-14 mb-96-48 flex flex-col items-center pointer-events-none">
        <Tag>Exchange</Tag>
        <h2 className="title-3 xs-title-4 -medium mt-16 whitespace-pre-line">{"Convert fiat\ncash easily."}</h2>
        <div className="relative mt-24 w-cols-4 md-w-cols-6 sm-w-cols-8 xs-w-cols-12 caption -book text-center">
          <p className="opacity-50">
            *The displayed conversion rates and fees may vary during the currency exchange process, and the rates shown were last updated at 23:59 on
            01.08.2026.
          </p>
        </div>
      </div>
      <div className="converter-container w-cols-4 md-w-cols-6 sm-w-cols-7 xs-w-cols-12">
        <div className="_currency-converter flex flex-col gap-8">
          <div className="_currency-card">
            <CurrencySelect value={from} onChange={setFrom} />
            <div className="slot subhead-2 -medium color-orange-900">
              <div className="input-container relative flex gap-4 items-center">
                <div className="whitespace-nowrap">{byCode(from).symbol}</div>
                <input
                  value={amount}
                  type="number"
                  min={0}
                  max={100000}
                  placeholder="100"
                  className="grow"
                  aria-label={`Amount in ${from}`}
                  onChange={(e) => setAmount(e.target.value)}
                />
                <span className="input-focus absolute" aria-hidden="true" />
              </div>
            </div>
          </div>
          <button
            className="swap-btn mx-auto"
            data-hitarea=""
            aria-label="swap button"
            data-swapped={swapped}
            onClick={() => {
              setFrom(to);
              setTo(from);
              setSwapped(!swapped);
            }}
          >
            <span className="_icon">
              <SwapIcon />
            </span>
          </button>
          <div className="_currency-card">
            <CurrencySelect value={to} onChange={setTo} />
            <div className="slot subhead-2 -medium color-orange-900">
              <div className="flex gap-4 items-center" aria-live="polite">
                <span>{byCode(to).symbol}</span>
                <span>{format(result)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="pb-120-64" />
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Falling flags: circles drop in when the section arrives and pile up along  */
/* the bottom; the pointer pushes them around.                                */
/* -------------------------------------------------------------------------- */
type Ball = { x: number; y: number; vx: number; vy: number; r: number; img: HTMLImageElement; delay: number };

function useFlagRain(section: React.RefObject<HTMLElement | null>, canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    const sec = section.current;
    const cv = canvasRef.current;
    if (!sec || !cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const images = CURRENCIES.map((c) => {
      const im = new Image();
      im.src = flag(c.code);
      return im;
    });
    let balls: Ball[] = [];
    let W = 0;
    let H = 0;
    let dpr = 1;
    let started = false;
    let running = false;
    let raf = 0;
    let t0 = 0;
    const pointer = { x: -1e4, y: -1e4 };

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = sec.clientWidth;
      H = sec.clientHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      cv.style.width = `${W}px`;
      cv.style.height = `${H}px`;
      const r = Math.max(20, Math.min(44, W * 0.028));
      balls.forEach((b) => (b.r = r));
    };

    const spawn = () => {
      const r = Math.max(20, Math.min(44, W * 0.028));
      balls = images.map((img, i) => ({
        x: r + Math.random() * (W - 2 * r),
        y: -r - Math.random() * H * 0.6,
        vx: (Math.random() - 0.5) * 2,
        vy: 0,
        r,
        img,
        delay: i * 25 + Math.random() * 300,
      }));
      if (reduce) {
        // Settle immediately into rows along the bottom.
        const perRow = Math.max(1, Math.floor(W / (2 * r)));
        balls.forEach((b, i) => {
          b.x = r + (i % perRow) * 2 * r + (Math.floor(i / perRow) % 2) * r;
          b.y = H - r - Math.floor(i / perRow) * 1.75 * r;
          b.delay = 0;
        });
      }
    };

    const step = (now: number) => {
      const elapsed = now - t0;
      const g = 0.5;
      const active = balls.filter((b) => b.delay <= elapsed);
      for (const b of active) {
        b.vy += g;
        const dx = b.x - pointer.x;
        const dy = b.y - pointer.y;
        const d = Math.hypot(dx, dy);
        if (d < 120 && d > 0) {
          const f = (1 - d / 120) * 1.6;
          b.vx += (dx / d) * f;
          b.vy += (dy / d) * f;
        }
        b.vx *= 0.99;
        b.vy *= 0.99;
        b.x += b.vx;
        b.y += b.vy;
      }
      for (let it = 0; it < 4; it++) {
        for (let i = 0; i < active.length; i++) {
          const a = active[i];
          for (let j = i + 1; j < active.length; j++) {
            const b = active[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const min = a.r + b.r;
            const d2 = dx * dx + dy * dy;
            if (d2 < min * min && d2 > 0) {
              const d = Math.sqrt(d2);
              const push = (min - d) / 2;
              const nx = dx / d;
              const ny = dy / d;
              a.x -= nx * push;
              a.y -= ny * push;
              b.x += nx * push;
              b.y += ny * push;
              const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
              if (rv < 0) {
                const imp = rv * 0.6;
                a.vx += imp * nx;
                a.vy += imp * ny;
                b.vx -= imp * nx;
                b.vy -= imp * ny;
              }
            }
          }
          if (a.y > H - a.r) {
            a.y = H - a.r;
            a.vy *= -0.3;
            a.vx *= 0.9;
          }
          if (a.x < a.r) {
            a.x = a.r;
            a.vx *= -0.5;
          }
          if (a.x > W - a.r) {
            a.x = W - a.r;
            a.vx *= -0.5;
          }
        }
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      for (const b of active) {
        if (b.img.complete && b.img.naturalWidth) ctx.drawImage(b.img, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
      }
      if (running) raf = requestAnimationFrame(step);
    };

    const start = () => {
      if (running) return;
      running = true;
      if (!started) {
        started = true;
        spawn();
        t0 = performance.now();
      }
      raf = requestAnimationFrame(step);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    resize();
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { rootMargin: "0px 0px -30% 0px" });
    io.observe(sec);
    const ro = new ResizeObserver(resize);
    ro.observe(sec);
    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };
    const onLeave = () => {
      pointer.x = -1e4;
      pointer.y = -1e4;
    };
    sec.addEventListener("pointermove", onMove);
    sec.addEventListener("pointerleave", onLeave);
    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      sec.removeEventListener("pointermove", onMove);
      sec.removeEventListener("pointerleave", onLeave);
    };
  }, [section, canvasRef]);
}
