/** 챕터 화면 세 장면. 모두 진행도 p(0–1)만으로 결정되어 스크롤을 거꾸로 돌려도 같은 그림이 나온다. */

type Ctx = CanvasRenderingContext2D;
type Rgb = [number, number, number];

const INK = "#131B33";
const PAPER = "#E3E8EB";
const SHEET = "#F7F8F6";
const WARM = "#D93A2B";
const COLD = "#2450C4";
const OCCLUDED = "#7A3FA6";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};

/** 전선 셋이 왼쪽에서 오른쪽으로 지나간다. 종이색에서 시작해 다음 섹션의 바탕색으로 끝난다. */
export function drawFronts(ctx: Ctx, w: number, h: number, p: number) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, w, h);
  const passes = [
    { from: 0, to: 0.46, fill: "#B4C8F0", marks: ["cold"], line: COLD, phase: 0 },
    { from: 0.27, to: 0.74, fill: "#F9B5A2", marks: ["warm"], line: WARM, phase: 1.9 },
    { from: 0.54, to: 1, fill: SHEET, marks: ["cold", "warm"], line: OCCLUDED, phase: 3.6 },
  ];
  const size = Math.max(13, Math.min(26, w / 52));
  const bow = Math.min(w * 0.13, 170);
  for (const pass of passes) {
    const t = clamp((p - pass.from) / (pass.to - pass.from));
    if (t <= 0) continue;
    const reach = bow * 1.5 + size * 2;
    const base = -reach + t * (w + reach * 2);
    const edge = (y: number, back = 0) =>
      base - back + Math.sin((y / h) * 3.4 + pass.phase + t * 0.9) * bow + Math.sin((y / h) * 7.1 + pass.phase * 2) * bow * 0.28;
    const curve = (back: number) => {
      for (let y = -20; y <= h + 20; y += 10) {
        if (y === -20) ctx.moveTo(edge(y, back), y);
        else ctx.lineTo(edge(y, back), y);
      }
    };
    ctx.beginPath();
    curve(0);
    ctx.lineTo(-10, h + 20);
    ctx.lineTo(-10, -20);
    ctx.closePath();
    ctx.fillStyle = pass.fill;
    ctx.fill();
    // 전선 뒤를 따르는 등압선
    ctx.strokeStyle = "rgb(19 27 51 / 0.28)";
    ctx.lineWidth = 1;
    for (let k = 1; k <= 5; k++) {
      ctx.beginPath();
      curve(k * k * size * 0.75 + size * 1.6 * k);
      ctx.stroke();
    }
    ctx.beginPath();
    curve(0);
    ctx.strokeStyle = pass.line;
    ctx.lineWidth = 4;
    ctx.stroke();
    let n = 0;
    for (let y = size; y < h + size; y += size * 3.1) {
      const angle = Math.atan2(edge(y + 2) - edge(y - 2), 4);
      ctx.save();
      ctx.translate(edge(y), y);
      ctx.rotate(Math.PI / 2 - angle);
      ctx.beginPath();
      if (pass.marks[n++ % pass.marks.length] === "cold") {
        ctx.moveTo(-size, 0);
        ctx.lineTo(0, -size * 1.5);
        ctx.lineTo(size, 0);
      } else {
        ctx.arc(0, 0, size, Math.PI, 0);
      }
      ctx.closePath();
      ctx.fillStyle = pass.line;
      ctx.fill();
      ctx.restore();
    }
  }
}

const DUSK: Rgb[] = [
  [247, 248, 246],
  [255, 214, 92],
  [240, 112, 74],
  [150, 44, 74],
  [48, 40, 98],
  [19, 27, 51],
];

function dusk(t: number): string {
  const v = clamp(t) * (DUSK.length - 1);
  const i = Math.min(DUSK.length - 2, Math.floor(v));
  return `rgb(${DUSK[i].map((c, k) => Math.round(c + (DUSK[i + 1][k] - c) * (v - i))).join(" ")})`;
}

/** 해가 지면서 하늘의 띠가 바깥에서부터 밤으로 바뀐다. */
export function drawDusk(ctx: Ctx, w: number, h: number, p: number) {
  const narrow = w < 760;
  const cx = w * (narrow ? 0.62 : 0.72);
  const sun = Math.min(w, h) * (narrow ? 0.17 : 0.15);
  const cy = h * 0.36 + smooth(p / 0.8) * (h * 0.64 + sun * 1.3);
  const far = Math.hypot(w, h) * 1.25;
  const bands = 11;
  for (let i = bands; i >= 0; i--) {
    const lag = (bands - i) / bands;
    ctx.fillStyle = dusk((p - 0.04) * 1.52 - lag * 0.38);
    ctx.beginPath();
    ctx.arc(cx, cy, i === bands ? far * 1.5 : sun * 1.3 + (far - sun) * (i / bands) ** 1.35, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, sun, 0, Math.PI * 2);
  ctx.fillStyle = p < 0.45 ? "#FFC62B" : `rgb(255 ${Math.round(198 - clamp((p - 0.45) / 0.3) * 96)} ${Math.round(43 + clamp((p - 0.45) / 0.3) * 26)})`;
  ctx.fill();
}

/** 제멋대로이던 바람이 한 방향으로 모이고, 가로줄마다 밤이 걷힌다. */
export function drawWind(ctx: Ctx, w: number, h: number, p: number) {
  const cell = Math.max(58, Math.min(104, w / 13));
  const cols = Math.ceil(w / cell) + 1;
  const rows = Math.ceil(h / cell);
  const band = h / rows;
  const calm = smooth(p / 0.72);
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, w, h);
  const cleared = Array.from({ length: rows }, (_, r) => {
    const start = 0.3 + (((r * 7) % rows) / rows) * 0.34;
    return smooth((p - start) / 0.34) * w;
  });
  ctx.fillStyle = PAPER;
  cleared.forEach((x, r) => ctx.fillRect(0, Math.floor(r * band), x, Math.ceil(band) + 1));

  const barbs = () => {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const wild = Math.sin(c * 1.27 + r * 0.61) * 2.3 + Math.cos(r * 1.43 - c * 0.37) * 1.9 + p * 2.4;
        const angle = wild * (1 - calm) - 0.42 * calm + Math.sin(c * 0.5 + r * 0.4) * 0.16;
        const force = 1 + ((c * 5 + r * 3) % 3) * (1 - calm) + calm * (1 + Math.round((c / cols) * 2));
        const len = cell * 0.56;
        ctx.save();
        ctx.translate((c + 0.5) * cell - cell * 0.2, (r + 0.5) * band);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.moveTo(-len / 2, 0);
        ctx.lineTo(len / 2, 0);
        for (let k = 0; k < Math.min(4, Math.round(force)); k++) {
          const x = -len / 2 + k * len * 0.17;
          ctx.moveTo(x, 0);
          ctx.lineTo(x - len * 0.13, -len * 0.36);
        }
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(len / 2, 0, cell * 0.055, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  };
  const region = (left: boolean) => {
    ctx.save();
    ctx.beginPath();
    cleared.forEach((x, r) => (left ? ctx.rect(0, r * band, x, band) : ctx.rect(x, r * band, w - x, band)));
    ctx.clip();
    ctx.lineWidth = 3;
    ctx.strokeStyle = ctx.fillStyle = left ? COLD : "#8FA3D8";
    barbs();
    ctx.restore();
  };
  region(false);
  region(true);
}

export const SCENES = { fronts: drawFronts, dusk: drawDusk, wind: drawWind };
export type SceneName = keyof typeof SCENES;
