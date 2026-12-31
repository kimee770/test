"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { at, AVERAGE, LAST, MONTHS, STATIONS } from "@/lib/data";
import { drawMap } from "@/lib/field";

const NARROW = 760;
const MONTHS_PER_SECOND = 2.2;

export function WeatherMap() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const current = useRef<number>(LAST);
  const target = useRef<number>(LAST);
  const playing = useRef(false);
  const redraw = useRef<() => void>(() => {});
  const [shown, setShown] = useState<number>(LAST);
  // 손잡이는 지도의 애니메이션을 기다리지 않고 고른 달로 바로 간다.
  const [chosen, setChosen] = useState<number>(LAST);
  const [isPlaying, setIsPlaying] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);

  const setPlay = useCallback((next: boolean) => {
    playing.current = next;
    setIsPlaying(next);
    redraw.current();
  }, []);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let previous = 0;
    let time = 0;
    let visible = true;

    const paint = () => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      if (el.width !== Math.round(w * ratio) || el.height !== Math.round(h * ratio)) {
        el.width = Math.round(w * ratio);
        el.height = Math.round(h * ratio);
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const narrow = window.innerWidth < NARROW;
      const sources = STATIONS.map((s) => {
        const [x, y] = narrow ? s.narrow : s.wide;
        return { x, y, value: at(s.paid, current.current) };
      });
      drawMap(ctx, w, h, sources, at(AVERAGE.paid, current.current), time);
    };

    const tick = (now: number) => {
      const delta = previous ? Math.min(0.05, (now - previous) / 1000) : 0;
      previous = now;
      time += delta;
      if (playing.current) {
        target.current = Math.min(LAST, target.current + delta * MONTHS_PER_SECOND);
        current.current = target.current;
        if (target.current === LAST) {
          playing.current = false;
          setIsPlaying(false);
          setChosen(LAST);
        }
      } else {
        const rest = target.current - current.current;
        current.current = Math.abs(rest) < 0.01 ? target.current : current.current + rest * Math.min(1, delta * 9);
      }
      setShown(current.current);
      paint();
      schedule();
    };

    const schedule = () => {
      cancelAnimationFrame(frame);
      const busy = playing.current || current.current !== target.current;
      if (visible && (!still || busy)) frame = requestAnimationFrame(tick);
      else previous = 0;
    };
    redraw.current = schedule;

    const resize = new ResizeObserver(paint);
    resize.observe(el);
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    watch.observe(el);

    // 처음 한 번은 1월부터 12월까지 흘려 보여 준다.
    const intro = window.setTimeout(() => {
      if (still || window.scrollY > 200) return;
      current.current = target.current = 0;
      setPlay(true);
    }, 700);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(intro);
      resize.disconnect();
      watch.disconnect();
    };
  }, [setPlay]);

  const go = (month: number) => {
    target.current = month;
    setChosen(month);
    setPlay(false);
  };

  const togglePlay = () => {
    if (playing.current) {
      target.current = Math.round(current.current);
      setChosen(target.current);
      setPlay(false);
      return;
    }
    if (target.current >= LAST) current.current = target.current = 0;
    setPlay(true);
  };

  const month = isPlaying ? Math.round(shown) : chosen;
  const station = STATIONS.find((s) => s.id === picked);
  const series = station ? station.paid : AVERAGE.paid;
  const now = Math.round(series[month]);
  const change = now - Math.round(series[0]);

  return (
    <section className="hero" id="map" aria-label="월별 작업실 기상도">
      <canvas ref={canvas} className="hero-canvas" aria-hidden="true" />
      <div className="hero-title">
        <h1>
          작업실
          <br />
          기상도<span>2026</span>
        </h1>
        <p>
          <span>창작 현장 여섯 분야에서 AI 사용이 얼마나 뜨거웠는지, 열두 달의 날씨로 읽습니다.</span>
        </p>
      </div>

      <ul className="stations">
        {STATIONS.map((s) => (
          <li
            key={s.id}
            style={
              {
                "--wx": `${s.wide[0] * 100}%`,
                "--wy": `${s.wide[1] * 100}%`,
                "--nx": `${s.narrow[0] * 100}%`,
                "--ny": `${s.narrow[1] * 100}%`,
              } as React.CSSProperties
            }
          >
            <button type="button" aria-pressed={picked === s.id} onClick={() => setPicked(picked === s.id ? null : s.id)}>
              <span className="station-dot" aria-hidden="true" />
              <span className="station-value">{Math.round(at(s.paid, shown))}°</span>
              <span className="station-name">{s.name}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className="scrubber">
        <button type="button" className="play" onClick={togglePlay} aria-label={isPlaying ? "일시정지" : "1월부터 재생"}>
          <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
            {isPlaying ? <path d="M4 3h4v14H4zM12 3h4v14h-4z" /> : <path d="M5 2.5 17 10 5 17.5z" />}
          </svg>
        </button>
        <div className="track">
          <input
            type="range"
            min={0}
            max={LAST}
            step={1}
            value={month}
            aria-label="월 선택"
            aria-valuetext={MONTHS[month]}
            onChange={(e) => go(Number(e.target.value))}
          />
          <ol aria-hidden="true">
            {MONTHS.map((m, i) => (
              <li key={m} className={i === month ? "on" : undefined}>
                {i + 1}
                <span>월</span>
              </li>
            ))}
          </ol>
        </div>
        <p className="readout">
          <span>
            {station ? station.name : "여섯 분야 평균"}, {MONTHS[month]}
          </span>
          <strong>{now}°</strong>
          <span>{month === 0 ? "올해의 출발점" : `1월보다 ${change >= 0 ? "+" : "−"}${Math.abs(change)}°`}</span>
        </p>
      </div>
    </section>
  );
}
