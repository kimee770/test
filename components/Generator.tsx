"use client";

import { useMemo, useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  generateScale,
  isValidHex,
  normalizeHex,
  readableText,
  randomHex,
  rgbToOklch,
  hexToRgb,
} from "@/lib/color";
import { formatExport, type ExportFormat } from "@/lib/export";
import styles from "./Generator.module.css";

const FORMATS: { id: ExportFormat; label: string }[] = [
  { id: "tailwind", label: "Tailwind" },
  { id: "css", label: "CSS Variables" },
  { id: "scss", label: "SCSS" },
  { id: "json", label: "JSON" },
];

export default function Generator({ baseHex }: { baseHex: string }) {
  const router = useRouter();
  const [input, setInput] = useState(baseHex.replace(/^#/, ""));
  const [format, setFormat] = useState<ExportFormat>("tailwind");
  const [name, setName] = useState("brand");
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    setInput(baseHex.replace(/^#/, ""));
  }, [baseHex]);

  const swatches = useMemo(() => generateScale(baseHex), [baseHex]);
  const exportText = useMemo(
    () => formatExport(swatches, format, name || "brand"),
    [swatches, format, name]
  );

  const baseOklch = useMemo(() => rgbToOklch(hexToRgb(baseHex)), [baseHex]);

  const navigate = useCallback(
    (hex: string) => {
      if (isValidHex(hex)) {
        router.push(`/generate/${normalizeHex(hex).slice(1)}`);
      }
    },
    [router]
  );

  const flashCopy = useCallback((key: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied((c) => (c === key ? null : c)), 1200);
  }, []);

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <span className={styles.logoDot} style={{ background: baseHex }} />
          <span className={styles.brandName}>ColorScale</span>
          <span className={styles.tag}>OKLCH</span>
        </div>

        <form
          className={styles.inputBar}
          onSubmit={(e) => {
            e.preventDefault();
            navigate(input);
          }}
        >
          <label className={styles.swatchInput} style={{ background: baseHex }}>
            <input
              type="color"
              value={baseHex}
              onChange={(e) => navigate(e.target.value)}
              aria-label="색상 선택"
            />
          </label>
          <span className={styles.hash}>#</span>
          <input
            className={styles.hexInput}
            value={input}
            spellCheck={false}
            onChange={(e) => setInput(e.target.value)}
            onBlur={() => navigate(input)}
            placeholder="81bd24"
            aria-label="hex 색상 코드"
          />
          <button type="submit" className={styles.btn}>
            생성
          </button>
          <button
            type="button"
            className={styles.btn}
            onClick={() => navigate(randomHex())}
            title="랜덤 색"
          >
            🔀 랜덤
          </button>
        </form>
      </header>

      <section className={styles.paletteWrap}>
        <div className={styles.palette}>
          {swatches.map((s) => {
            const fg = readableText(s.hex);
            const key = `sw-${s.step}`;
            return (
              <button
                key={s.step}
                className={styles.swatch}
                style={{ background: s.hex, color: fg }}
                onClick={() => flashCopy(key, s.hex)}
                title={`${s.hex} 복사`}
              >
                {s.isAnchor && (
                  <span className={styles.anchor} style={{ borderColor: fg }} />
                )}
                <span className={styles.step}>{s.step}</span>
                <span className={styles.hexLabel}>
                  {copied === key ? "복사됨 ✓" : s.hex}
                </span>
              </button>
            );
          })}
        </div>
        <p className={styles.hint}>
          카드를 클릭하면 hex 코드가 복사됩니다 · 기준색 앵커:{" "}
          <b>{swatches.find((s) => s.isAnchor)?.step}</b> · L{" "}
          {baseOklch.l.toFixed(2)} / C {baseOklch.c.toFixed(2)} / H{" "}
          {Math.round(baseOklch.h)}°
        </p>
      </section>

      <section className={styles.exportPanel}>
        <div className={styles.exportHead}>
          <div className={styles.tabs}>
            {FORMATS.map((f) => (
              <button
                key={f.id}
                className={`${styles.tab} ${format === f.id ? styles.tabActive : ""}`}
                onClick={() => setFormat(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className={styles.exportRight}>
            <label className={styles.nameField}>
              이름
              <input
                value={name}
                onChange={(e) =>
                  setName(e.target.value.replace(/[^a-zA-Z0-9_-]/g, ""))
                }
                placeholder="brand"
              />
            </label>
            <button
              className={styles.copyBtn}
              onClick={() => flashCopy("export", exportText)}
            >
              {copied === "export" ? "복사됨 ✓" : "📋 복사"}
            </button>
          </div>
        </div>
        <pre className={styles.code}>{exportText}</pre>
      </section>

      <footer className={styles.footer}>
        OKLCH 색공간 기반 · 지각적으로 균일한 명도 스케일 · Next.js
      </footer>
    </main>
  );
}
