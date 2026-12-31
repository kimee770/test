"use client";

import { useState } from "react";
import { CRITERIA, TOOLS } from "@/lib/data";

/** 24–86 범위의 값을 한 가지 파랑의 옅음에서 짙음으로 옮긴다. */
function shade(value: number) {
  const t = Math.min(1, Math.max(0, (value - 20) / 68));
  const mix = (a: number, b: number) => Math.round(a + (b - a) * t);
  return { background: `rgb(${mix(230, 26)} ${mix(236, 60)} ${mix(247, 158)})`, color: value >= 62 ? "#fff" : "#131B33" };
}

export function CriteriaTable() {
  const [sort, setSort] = useState(0);
  const rows = [...TOOLS].sort((a, b) => b.scores[sort] - a.scores[sort]);
  const top = rows[0];
  return (
    <>
      <p className="finding" aria-live="polite">
        <strong>{CRITERIA[sort]}</strong> 기준을 가장 많이 꼽은 분야는 <strong>{top.name}</strong> 도구입니다. 응답자 100명 중 {top.scores[sort]}명이 골랐습니다.
      </p>
      <div className="scroll-x" data-cue="" tabIndex={0} role="region" aria-label="도구별 선택 기준 표">
        <table className="heat">
          <thead>
            <tr>
              <td />
              {CRITERIA.map((c, i) => (
                <th key={c} scope="col" aria-sort={i === sort ? "descending" : undefined}>
                  <button type="button" onClick={() => setSort(i)}>
                    {c}
                    <svg viewBox="0 0 10 10" width="10" height="10" aria-hidden="true"><path d="M1 3h8L5 8z" /></svg>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((t, r) => (
              <tr key={t.name}>
                <th scope="row">{t.name}</th>
                {t.scores.map((v, i) => (
                  <td key={CRITERIA[i]} style={{ ...shade(v), "--i": r + i } as React.CSSProperties} title={`${t.name}, ${CRITERIA[i]}: ${v}%`}>{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
