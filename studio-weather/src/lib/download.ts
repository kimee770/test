export function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** SVG 차트를 제목과 예시 데이터 표기를 붙인 PNG로 저장한다. */
export async function saveChart(svg: SVGSVGElement, title: string, name: string) {
  const width = svg.width.baseVal.value;
  const height = svg.height.baseVal.value;
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
  await image.decode();
  const pad = 32;
  const head = 84;
  const scale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = (width + pad * 2) * scale;
  canvas.height = (height + head + pad) * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(scale, scale);
  ctx.fillStyle = "#F7F8F6";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#131B33";
  ctx.font = '700 20px "IBM Plex Sans KR", sans-serif';
  ctx.fillText(title, pad, 42);
  ctx.fillStyle = "#4C5670";
  ctx.font = '400 13px "IBM Plex Sans KR", sans-serif';
  ctx.fillText("빨강 의뢰 작업, 파랑 개인 작업. 예시 데이터. 작업실 기상도 2026", pad, 66);
  ctx.drawImage(image, pad, head, width, height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/png"));
  if (blob) saveBlob(blob, name);
}
