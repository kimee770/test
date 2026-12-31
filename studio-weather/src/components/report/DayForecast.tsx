"use client";

import { useState } from "react";
import { STAGES } from "@/lib/data";

export function DayForecast() {
  const [index, setIndex] = useState(1);
  const stage = STAGES[index];
  return (
    <div className="day">
      <div className="hours" role="group" aria-label="작업 단계 선택">
        {STAGES.map((s, i) => (
          <button
            key={s.name}
            type="button"
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
            style={{ "--heat": s.heat } as React.CSSProperties}
          >
            <span className="hour-name">{s.name}</span>
            <span className="tube" aria-hidden="true"><i /></span>
            <span className="hour-value">{s.heat}°</span>
          </button>
        ))}
      </div>
      <div className="briefing" aria-live="polite">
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
  );
}
