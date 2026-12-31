import { PRICES } from "@/lib/data";

const MAX = 550;
const pct = (v: number) => `${(v / MAX) * 100}%`;

export function PriceShift() {
  const rows = PRICES.map((p) => ({ ...p, rate: Math.round(((p.after - p.before) / p.before) * 100) })).sort((a, b) => b.rate - a.rate);
  return (
    <div className="prices" data-cue="">
      <p className="key">
        <span><i className="hollow" /> 2025년</span>
        <span><i className="up" /> 2026년, 오름</span>
        <span><i className="down" /> 2026년, 내림</span>
      </p>
      <ul>
        {rows.map((p, i) => {
          const up = p.after > p.before;
          return (
            <li key={p.name} className={up ? "up" : "down"} style={{ "--i": i, "--from": pct(p.before) } as React.CSSProperties}>
              <span className="price-name">{p.name}</span>
              <span className="rail" aria-hidden="true">
                <i className="bar" style={{ left: pct(Math.min(p.before, p.after)), width: pct(Math.abs(p.after - p.before)) }} />
                <i className="from" style={{ left: pct(p.before) }} />
                <i className="to" style={{ left: pct(p.after) }} />
              </span>
              <span className="price-value">
                {p.before}만 → <strong>{p.after}만원</strong>
              </span>
              <span className="price-rate">{up ? "+" : "−"}{Math.abs(p.rate)}%</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
