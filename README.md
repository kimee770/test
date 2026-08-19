# ColorScale

기준 색 하나로 Tailwind 스타일 **11단계(50–950) 색 스케일**을 생성하는 웹 서비스입니다.
[uicolors.app](https://uicolors.app) 스타일이며, 색 계산은 **OKLCH 색공간** 기반이라 어떤 색을 넣어도 지각적으로 균일한 명도 스케일이 나옵니다.

## 기능

- hex 색 입력 → 50–950 스케일 자동 생성
- 기준색을 명도에 따라 가장 가까운 단계에 **앵커**로 배치 (팔레트에 원본 색 그대로 존재)
- 채도 종형 곡선 (중간 단계 진하고 양 끝 옅게) + sRGB gamut clipping
- URL로 색 공유: `/generate/81bd24`
- 카드 클릭 복사, 랜덤 색, 다크모드 자동
- Export 4종: **Tailwind / CSS Variables / SCSS / JSON**

## 개발

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # 프로덕션 빌드
```

## 구조

```
app/
  page.tsx                기본 색으로 리다이렉트
  generate/[hex]/page.tsx hex 검증 + URL 정규화
lib/
  color.ts   OKLCH 변환 · gamut clipping · generateScale (핵심 로직)
  export.ts  Tailwind/CSS/SCSS/JSON 포맷터
components/
  Generator.tsx  입력·팔레트·Export UI (client)
```

## 배포

Next.js App Router 프로젝트로, Vercel 등 정적/서버리스 호스팅에 바로 배포할 수 있습니다.
