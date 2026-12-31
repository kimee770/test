/**
 * 이 리포트의 모든 수치는 화면 구성을 위해 만든 예시 데이터다.
 * 실제 조사 결과로 바꿀 때는 이 파일만 고치면 지도, 차트, 표, CSV가 함께 바뀐다.
 * 단위: 1° = 작업 100건 중 AI를 쓴 작업 1건.
 */

export const MONTHS = ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"] as const;
export const LAST = MONTHS.length - 1;

export interface Station {
  id: string;
  name: string;
  /** 의뢰받은 작업의 월별 온도 */
  paid: number[];
  /** 개인 작업의 월별 온도 */
  own: number[];
  /** 지도 위 위치 (0–1), 넓은 화면과 좁은 화면 */
  wide: [number, number];
  narrow: [number, number];
}

export const STATIONS: Station[] = [
  {
    id: "web",
    name: "웹 제작",
    paid: [45, 48, 52, 55, 58, 63, 66, 68, 71, 73, 76, 78],
    own: [56, 58, 60, 62, 63, 65, 66, 68, 69, 70, 71, 72],
    wide: [0.8, 0.24],
    narrow: [0.72, 0.53],
  },
  {
    id: "video",
    name: "영상",
    paid: [30, 33, 37, 40, 46, 49, 53, 57, 60, 64, 66, 69],
    own: [41, 43, 46, 48, 50, 53, 55, 56, 58, 60, 61, 62],
    wide: [0.6, 0.4],
    narrow: [0.36, 0.575],
  },
  {
    id: "brand",
    name: "브랜딩",
    paid: [28, 30, 31, 35, 38, 40, 43, 45, 47, 50, 52, 54],
    own: [36, 37, 40, 42, 44, 45, 47, 48, 50, 50, 51, 52],
    wide: [0.44, 0.66],
    narrow: [0.12, 0.665],
  },
  {
    id: "threeD",
    name: "3D·모션",
    paid: [20, 22, 25, 26, 30, 33, 35, 39, 42, 44, 47, 51],
    own: [31, 33, 35, 36, 38, 40, 41, 43, 45, 46, 47, 48],
    wide: [0.88, 0.58],
    narrow: [0.7, 0.655],
  },
  {
    id: "sound",
    name: "사운드",
    paid: [18, 19, 21, 24, 26, 27, 31, 33, 34, 37, 39, 41],
    own: [33, 34, 35, 36, 36, 37, 38, 38, 39, 40, 40, 41],
    wide: [0.68, 0.74],
    narrow: [0.52, 0.745],
  },
  {
    id: "illust",
    name: "일러스트",
    paid: [22, 23, 22, 24, 25, 27, 26, 28, 29, 28, 30, 31],
    own: [34, 33, 34, 32, 31, 30, 29, 29, 28, 27, 27, 26],
    wide: [0.15, 0.72],
    narrow: [0.15, 0.785],
  },
];

const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;
const monthly = (key: "paid" | "own") => MONTHS.map((_, m) => mean(STATIONS.map((s) => s[key][m])));

/** 여섯 분야의 단순 평균 */
export const AVERAGE = { paid: monthly("paid"), own: monthly("own") };

/** 소수 월(예: 3.4)의 값을 앞뒤 달 사이에서 보간한다. */
export function at(series: number[], month: number): number {
  const a = Math.floor(month);
  const b = Math.min(a + 1, series.length - 1);
  return series[a] + (series[b] - series[a]) * (month - a);
}

export interface Stage {
  name: string;
  heat: number;
  machine: string;
  hand: string;
}

export const STAGES: Stage[] = [
  { name: "의뢰 접수", heat: 12, machine: "통화 녹취를 요약하고 빠진 질문을 찾습니다.", hand: "의뢰인이 말하지 않은 걱정을 알아채는 일은 사람이 합니다." },
  { name: "조사", heat: 71, machine: "시장 자료를 모으고 경쟁 사례를 한 장으로 정리합니다.", hand: "무엇을 버릴지 고르고 출처를 확인합니다." },
  { name: "발상", heat: 48, machine: "버릴 것을 전제로 방향을 서른 개쯤 뽑습니다.", hand: "그중 하나에 이유를 붙입니다. 대개 목록에 없던 것이 남습니다." },
  { name: "시안", heat: 63, machine: "색과 구도를 바꾼 변형을 빠르게 늘립니다.", hand: "의뢰인 앞에 놓을 세 장을 고르고 순서를 정합니다." },
  { name: "제작", heat: 44, machine: "배경 정리, 누끼, 반복 코드처럼 답이 있는 일을 맡습니다.", hand: "마감 품질을 가르는 선, 간격, 소리의 결을 다듬습니다." },
  { name: "수정", heat: 38, machine: "흩어진 피드백을 묶고 서로 부딪히는 요청을 표시합니다.", hand: "받아들일 것과 설득할 것을 나눕니다." },
  { name: "검수", heat: 57, machine: "오탈자, 규격, 누락 파일을 확인합니다.", hand: "처음 의뢰서로 돌아가 답이 되었는지 읽습니다." },
  { name: "납품", heat: 22, machine: "파일 이름과 사용 안내서 초안을 만듭니다.", hand: "설명하고, 다음 일을 약속합니다." },
];

export const CRITERIA = ["결과 품질", "세밀한 제어", "속도", "가격", "저작권 안심", "기존 도구 연결"] as const;

export const TOOLS: { name: string; scores: number[] }[] = [
  { name: "글쓰기", scores: [81, 46, 62, 38, 29, 57] },
  { name: "이미지", scores: [76, 84, 41, 44, 69, 52] },
  { name: "영상", scores: [79, 73, 35, 66, 61, 48] },
  { name: "음성", scores: [83, 51, 39, 42, 77, 33] },
  { name: "코드", scores: [68, 55, 72, 47, 24, 86] },
];

export const PRICES: { name: string; before: number; after: number }[] = [
  { name: "브랜드 가이드", before: 420, after: 510 },
  { name: "30초 영상", before: 380, after: 350 },
  { name: "랜딩 페이지", before: 260, after: 215 },
  { name: "로고 세트", before: 180, after: 165 },
  { name: "제품 3D 컷", before: 90, after: 104 },
  { name: "효과음 묶음", before: 60, after: 58 },
  { name: "삽화 1점", before: 45, after: 52 },
];

export function toCsv(): string {
  const rows: (string | number)[][] = [["표", "항목", "구분", "값", "단위"]];
  for (const s of STATIONS) {
    MONTHS.forEach((m, i) => {
      rows.push(["월별 온도", s.name, `의뢰 작업 ${m}`, s.paid[i], "%"]);
      rows.push(["월별 온도", s.name, `개인 작업 ${m}`, s.own[i], "%"]);
    });
  }
  for (const s of STAGES) rows.push(["작업 단계", s.name, "AI 사용", s.heat, "%"]);
  for (const t of TOOLS) CRITERIA.forEach((c, i) => rows.push(["선택 기준", t.name, c, t.scores[i], "%"]));
  for (const p of PRICES) rows.push(["단가", p.name, "2025", p.before, "만원"], ["단가", p.name, "2026", p.after, "만원"]);
  return [["예시 데이터 (실제 조사 결과가 아님)"], ...rows].map((r) => r.join(",")).join("\n");
}
