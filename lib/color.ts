// OKLCH 기반 색 스케일 생성 라이브러리
// 의존성 없이 hex <-> OKLCH 변환 + gamut clipping + 11단계 스케일 생성

export type RGB = { r: number; g: number; b: number }; // 0..1
export type OKLCH = { l: number; c: number; h: number }; // l:0..1, c:0..~0.4, h:0..360

export const SCALE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export type ScaleStep = (typeof SCALE_STEPS)[number];

// 각 단계의 목표 명도(L). uicolors 스타일. 500이 앵커 후보.
const TARGET_L: Record<ScaleStep, number> = {
  50: 0.971,
  100: 0.936,
  200: 0.885,
  300: 0.808,
  400: 0.704,
  500: 0.62,
  600: 0.55,
  700: 0.47,
  800: 0.39,
  900: 0.33,
  950: 0.24,
};

// ---------- hex <-> sRGB ----------

export function isValidHex(hex: string): boolean {
  return /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(hex.trim());
}

export function normalizeHex(hex: string): string {
  let h = hex.trim().replace(/^#/, "").toLowerCase();
  if (h.length === 3) {
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  }
  return "#" + h;
}

export function hexToRgb(hex: string): RGB {
  const h = normalizeHex(hex).slice(1);
  return {
    r: parseInt(h.slice(0, 2), 16) / 255,
    g: parseInt(h.slice(2, 4), 16) / 255,
    b: parseInt(h.slice(4, 6), 16) / 255,
  };
}

export function rgbToHex({ r, g, b }: RGB): string {
  const to = (v: number) =>
    Math.round(clamp01(v) * 255)
      .toString(16)
      .padStart(2, "0");
  return "#" + to(r) + to(g) + to(b);
}

// ---------- sRGB gamma <-> linear ----------

function srgbToLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function linearToSrgb(c: number): number {
  return c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

// ---------- linear sRGB <-> OKLab <-> OKLCH ----------
// Björn Ottosson, OKLab

export function rgbToOklch({ r, g, b }: RGB): OKLCH {
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);

  const l_ = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m_ = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s_ = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);

  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const bb = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;

  const C = Math.sqrt(a * a + bb * bb);
  let H = (Math.atan2(bb, a) * 180) / Math.PI;
  if (H < 0) H += 360;

  return { l: L, c: C, h: H };
}

export function oklchToRgb({ l: L, c: C, h: H }: OKLCH): RGB {
  const hr = (H * Math.PI) / 180;
  const a = C * Math.cos(hr);
  const b = C * Math.sin(hr);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l3 = l_ * l_ * l_;
  const m3 = m_ * m_ * m_;
  const s3 = s_ * s_ * s_;

  const lr = 4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
  const lg = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
  const lb = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3;

  return {
    r: linearToSrgb(lr),
    g: linearToSrgb(lg),
    b: linearToSrgb(lb),
  };
}

// ---------- helpers ----------

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function inGamut({ r, g, b }: RGB): boolean {
  const e = 1e-4;
  return r >= -e && r <= 1 + e && g >= -e && g <= 1 + e && b >= -e && b <= 1 + e;
}

// 표현 범위(sRGB) 밖이면 채도(C)를 이진 탐색으로 줄여 가장 가까운 표현 가능한 색을 찾음
export function oklchToRgbClipped(color: OKLCH): RGB {
  const direct = oklchToRgb(color);
  if (inGamut(direct)) return direct;

  let lo = 0;
  let hi = color.c;
  let result = oklchToRgb({ ...color, c: 0 });
  for (let i = 0; i < 25; i++) {
    const mid = (lo + hi) / 2;
    const candidate = oklchToRgb({ ...color, c: mid });
    if (inGamut(candidate)) {
      result = candidate;
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return result;
}

export function oklchToHex(color: OKLCH): string {
  return rgbToHex(oklchToRgbClipped(color));
}

// 기준색이 어느 단계에 가장 가까운지 (L 기준으로 스냅)
export function closestStep(baseL: number): ScaleStep {
  let best: ScaleStep = 500;
  let bestDiff = Infinity;
  for (const step of SCALE_STEPS) {
    const diff = Math.abs(TARGET_L[step] - baseL);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = step;
    }
  }
  return best;
}

// 채도 곡선: 중간 단계에서 최대, 양 끝으로 갈수록 감소 (종형)
function chromaMultiplier(step: ScaleStep): number {
  // 400~600 부근이 1.0, 50/950은 약 0.35
  const peak = 500;
  const idx = SCALE_STEPS.indexOf(step);
  const peakIdx = SCALE_STEPS.indexOf(peak);
  const dist = Math.abs(idx - peakIdx) / Math.max(peakIdx, SCALE_STEPS.length - 1 - peakIdx);
  // dist 0 -> 1.0, dist 1 -> 0.35
  return 1 - 0.65 * dist * dist;
}

export type Swatch = { step: ScaleStep; hex: string; oklch: OKLCH; isAnchor: boolean };

// 메인: 기준 hex -> 11단계 스케일
export function generateScale(baseHex: string): Swatch[] {
  const base = rgbToOklch(hexToRgb(baseHex));
  const anchor = closestStep(base.l);

  return SCALE_STEPS.map((step) => {
    const l = TARGET_L[step];
    const c = base.c * chromaMultiplier(step);
    const h = base.h;
    const oklch: OKLCH = { l, c, h };
    // 앵커 단계는 기준색을 그대로 유지 (사용자가 넣은 색이 팔레트에 정확히 존재)
    const hex = step === anchor ? normalizeHex(baseHex) : oklchToHex(oklch);
    return { step, hex, oklch: step === anchor ? base : oklch, isAnchor: step === anchor };
  });
}

// 대비: 배경색 위에서 흰/검 텍스트 중 읽기 좋은 쪽
export function readableText(hex: string): "#000000" | "#ffffff" {
  const { r, g, b } = hexToRgb(hex);
  // 상대 휘도 (WCAG)
  const lum =
    0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
  return lum > 0.42 ? "#000000" : "#ffffff";
}

export function randomHex(): string {
  const h = Math.floor(Math.random() * 360);
  const s = 0.55 + Math.random() * 0.35;
  const l = 0.45 + Math.random() * 0.2;
  // 대략적인 HSL -> hex
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0,
    g = 0,
    b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return rgbToHex({ r: r + m, g: g + m, b: b + m });
}
