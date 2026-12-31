"use client";

import { useRef, useState } from "react";
import { AVERAGE, LAST, MONTHS, STATIONS } from "@/lib/data";
import { saveChart } from "@/lib/download";
import { useWidth } from "./useWidth";

const WARM = "#D93A2B";
const COLD = "#2450C4";
const MAX = 80;
const M = { top: 20, right: 92, bottom: 34, left: 40 };
const OPTIONS = [{ id: "all", name: "전체 평균", ...AVERAGE }, ...STATIONS];

export function TrendChart() {
  const [id, setId] = useState("all");
  const [month, setMonth] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const [box, width] = useWidth<HTMLDivElement>(1000);
  const data = OPTIONS.find((o) => o.id === id) ?? OPTIONS[0];

  const narrow = width < 560;
  const right = narrow ? 78 : M.right;
  const height = narrow ? 320 : 440;
  const x = (i: number) => M.left + (i / LAST) * (width - M.left - right);
  const y = (v: number) => M.top + (1 - v / MAX) * (height - M.top - M.bottom);
  const path = (values: number[]) => values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");

  const series = [
    { key: "paid", name: "의뢰 작업", color: WARM, values: data.paid },
    { key: "own", name: "개인 작업", color: COLD, values: data.own },
  ];
  // 끝점 이름표가 겹치면 위아래로 벌리고 얇은 선으로 잇는다.
  const ends = series.map((s) => y(s.values[LAST]));
  const [upper, lower] = ends[0] <= ends[1] ? [0, 1] : [1, 0];
  const lack = Math.max(0, 40 - (ends[lower] - ends[upper]));
  const labels = [...ends];
  labels[upper] -= lack / 2;
  labels[lower] += lack / 2;

  const pick = (e: React.PointerEvent<SVGSVGElement>) => {
    const left = e.currentTarget.getBoundingClientRect().left;
    const t = (e.clientX - left - M.left) / (width - M.left - right);
    setMonth(Math.round(Math.min(1, Math.max(0, t)) * LAST));
  };
  const onKey = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    setMonth((m) => Math.min(LAST, Math.max(0, (m ?? (step > 0 ? -1 : LAST + 1)) + step)));
  };

  return (
    <div className="panel" data-cue="">
      <div className="toolbar">
        <div className="chips" role="group" aria-label="분야 선택">
          {OPTIONS.map((o) => (
            <button key={o.id} type="button" aria-pressed={o.id === id} onClick={() => setId(o.id)}>
              {o.name}
            </button>
          ))}
        </div>
        <div className="actions">
          <button type="button" className="text-button" aria-pressed={table} onClick={() => setTable(!table)}>
            {table ? "차트로 보기" : "표로 보기"}
          </button>
          {!table && (
            <button
              type="button"
              className="text-button"
              onClick={() => svg.current && saveChart(svg.current, `월별 AI 사용 온도: ${data.name}`, `studio-weather-${data.id}.png`)}
            >
              이미지로 저장
            </button>
          )}
        </div>
      </div>

      <div ref={box} className="chart">
        {table ? (
          <div className="scroll-x" tabIndex={0} role="region" aria-label="월별 온도 표">
            <table className="plain">
              <thead>
                <tr>
                  <th scope="col">{data.name}</th>
                  {MONTHS.map((m) => (
                    <th key={m} scope="col">{m}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {series.map((s) => (
                  <tr key={s.key}>
                    <th scope="row">{s.name}</th>
                    {s.values.map((v, i) => (
                      <td key={i}>{Math.round(v)}°</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <>
            <svg
              ref={svg}
              width={width}
              height={height}
              role="img"
              tabIndex={0}
              aria-label={`${data.name}: 의뢰 작업 ${Math.round(data.paid[0])}도에서 ${Math.round(data.paid[LAST])}도, 개인 작업 ${Math.round(data.own[0])}도에서 ${Math.round(data.own[LAST])}도`}
              onPointerMove={pick}
              onPointerDown={pick}
              onPointerLeave={() => setMonth(null)}
              onBlur={() => setMonth(null)}
              onKeyDown={onKey}
              fontFamily='"IBM Plex Sans KR", sans-serif'
              fontSize={13}
            >
              {[0, 20, 40, 60, 80].map((v) => (
                <g key={v}>
                  <line x1={M.left} x2={width - right} y1={y(v)} y2={y(v)} stroke="#D5DADF" />
                  <text x={M.left - 10} y={y(v) + 4} textAnchor="end" fill="#4C5670">{v}°</text>
                </g>
              ))}
              {MONTHS.map((m, i) => (narrow && i % 2 ? null : (
                <text key={m} x={x(i)} y={height - 8} textAnchor="middle" fill="#4C5670">{i + 1}월</text>
              )))}
              {month !== null && <line x1={x(month)} x2={x(month)} y1={M.top} y2={height - M.bottom} stroke="#131B33" />}
              {series.map((s, k) => (
                <g key={s.key}>
                  <path className="trace" pathLength={1} d={path(s.values)} fill="none" stroke={s.color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
                  <line x1={x(LAST) + 7} y1={ends[k]} x2={x(LAST) + 15} y2={labels[k]} stroke="#4C5670" />
                  <circle cx={x(month ?? LAST)} cy={y(s.values[month ?? LAST])} r={5} fill={s.color} stroke="#F7F8F6" strokeWidth={2} />
                  <text x={x(LAST) + 19} y={labels[k] - 2} fill="#131B33" fontSize={17} fontWeight={700}>{Math.round(s.values[LAST])}°</text>
                  <text x={x(LAST) + 19} y={labels[k] + 14} fill="#4C5670" fontSize={12}>{s.name}</text>
                </g>
              ))}
            </svg>
            {month !== null && (
              <div className={`tip ${month > LAST / 2 ? "flip" : ""}`} style={{ left: x(month) }} role="status">
                <span>{MONTHS[month]}</span>
                {series.map((s) => (
                  <p key={s.key}>
                    <i style={{ background: s.color }} />
                    <strong>{Math.round(s.values[month])}°</strong> {s.name}
                  </p>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
