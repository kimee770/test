import { contours, type ContourMultiPolygon } from "d3-contour";

export interface Source {
  x: number;
  y: number;
  value: number;
}

const STEP = 4;
const LOW = 12;
const LEVELS = Array.from({ length: 19 }, (_, i) => LOW + i * STEP);

/** 추운 쪽은 파랑, 더운 쪽은 빨강, 40° 부근은 종이색에 가깝게. */
const STOPS: [number, [number, number, number]][] = [
  [12, [124, 158, 232]],
  [28, [184, 202, 238]],
  [42, [236, 239, 238]],
  [56, [250, 194, 176]],
  [80, [238, 96, 76]],
];

function bandColor(value: number): string {
  let i = 0;
  while (i < STOPS.length - 2 && value > STOPS[i + 1][0]) i++;
  const [v0, a] = STOPS[i];
  const [v1, b] = STOPS[i + 1];
  const t = Math.min(1, Math.max(0, (value - v0) / (v1 - v0)));
  return `rgb(${a.map((c, k) => Math.round(c + (b[k] - c) * t)).join(" ")})`;
}

/** 관측소 값을 거리로 가중 평균하고 완만한 물결을 더한 온도장. */
export function sample(sources: Source[], aspect: number, x: number, y: number, time: number): number {
  let weight = 0;
  let sum = 0;
  for (const s of sources) {
    const dx = (x - s.x) * aspect;
    const dy = y - s.y;
    const w = 1 / (dx * dx + dy * dy + 0.012) ** 1.35;
    weight += w;
    sum += w * s.value;
  }
  const wave = Math.sin(x * aspect * 4.1 + time * 0.21) * Math.cos(y * 5.3 - time * 0.16) * 2.6;
  return sum / weight + wave + Math.sin((x * aspect - y) * 7.5 + time * 0.13) * 1.2;
}

/** 격자를 화면보다 조금 크게 잡아 등치선이 화면 테두리를 따라 닫히는 부분을 감춘다. */
const PAD = 0.06;

export function drawMap(ctx: CanvasRenderingContext2D, width: number, height: number, sources: Source[], front: number, time: number) {
  const aspect = width / height;
  const long = 92;
  const cols = aspect >= 1 ? long : Math.max(32, Math.round(long * aspect));
  const rows = aspect >= 1 ? Math.max(32, Math.round(long / aspect)) : long;
  const span = 1 + PAD * 2;
  const grid = new Array<number>(cols * rows);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      grid[j * cols + i] = sample(sources, aspect, ((i + 0.5) / cols) * span - PAD, ((j + 0.5) / rows) * span - PAD, time);
    }
  }
  const px = (gx: number) => ((gx / cols) * span - PAD) * width;
  const py = (gy: number) => ((gy / rows) * span - PAD) * height;
  const trace = (shape: ContourMultiPolygon) => {
    ctx.beginPath();
    for (const polygon of shape.coordinates) {
      for (const ring of polygon) {
        ring.forEach(([gx, gy], k) => (k ? ctx.lineTo(px(gx), py(gy)) : ctx.moveTo(px(gx), py(gy))));
        ctx.closePath();
      }
    }
  };

  ctx.fillStyle = bandColor(LOW - STEP / 2);
  ctx.fillRect(0, 0, width, height);
  const maker = contours().size([cols, rows]);
  for (const level of LEVELS) {
    const shape = maker.contour(grid, level);
    if (!shape.coordinates.length) continue;
    trace(shape);
    ctx.fillStyle = bandColor(level + STEP / 2);
    ctx.fill();
    ctx.lineWidth = level % 20 === 0 ? 1.4 : 0.7;
    ctx.strokeStyle = "rgb(19 27 51 / 0.34)";
    ctx.stroke();
  }

  // 정체전선: 평균 온도를 지나는 선. 삼각형은 더운 쪽, 반원은 추운 쪽을 향한다.
  const line = maker.contour(grid, front);
  trace(line);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "#131B33";
  ctx.stroke();
  const size = Math.max(8, Math.min(12, width / 110));
  const gap = size * 4.6;
  for (const polygon of line.coordinates) {
    for (const ring of polygon) {
      let travelled = gap / 2;
      let index = 0;
      for (let k = 1; k < ring.length; k++) {
        const ax = px(ring[k - 1][0]);
        const ay = py(ring[k - 1][1]);
        const dx = px(ring[k][0]) - ax;
        const dy = py(ring[k][1]) - ay;
        const length = Math.hypot(dx, dy);
        if (!length) continue;
        while (travelled <= length) {
          const t = travelled / length;
          drawFrontMark(ctx, ax + dx * t, ay + dy * t, Math.atan2(dy, dx), size, index++ % 2 === 0, (nx, ny) =>
            sample(sources, aspect, nx / width, ny / height, time) > front,
          );
          travelled += gap;
        }
        travelled -= length;
      }
    }
  }
}

function drawFrontMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  size: number,
  cold: boolean,
  isWarm: (x: number, y: number) => boolean,
) {
  const warmAhead = isWarm(x + Math.cos(angle - Math.PI / 2) * size, y + Math.sin(angle - Math.PI / 2) * size);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(warmAhead === cold ? angle : angle + Math.PI);
  ctx.beginPath();
  if (cold) {
    ctx.moveTo(-size * 0.85, 0);
    ctx.lineTo(0, -size * 1.35);
    ctx.lineTo(size * 0.85, 0);
    ctx.fillStyle = "#2450C4";
  } else {
    ctx.arc(0, 0, size * 0.85, Math.PI, 0);
    ctx.fillStyle = "#D93A2B";
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
