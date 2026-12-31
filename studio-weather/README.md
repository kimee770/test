# 작업실 기상도 2026

창작 현장의 AI 사용을 일기예보로 읽는 인터랙티브 리포트입니다.
[ai-website-cloner-template](https://github.com/JCodesMore/ai-website-cloner-template)(MIT)의 Next.js 구성에서 출발했습니다.

`contralabs.com/creative-intelligence-report-2026`에서는 "스크롤로 읽는 데이터 리포트"라는 형식만 참고했습니다.
이름, 문구, 수치, 색, 서체, 그래픽은 모두 새로 만들었고 원본의 텍스트, 이미지, 코드는 들어 있지 않습니다.

**모든 수치는 예시 데이터입니다.** `src/lib/data.ts`를 바꾸면 지도, 차트, 표, CSV가 함께 바뀝니다.
제목과 본문의 해석 문장은 `src/app/page.tsx`에서 따로 고쳐야 합니다.

## 실행

```bash
npm install
npm run dev
```

`npm run check`는 린트, 타입 검사, 빌드를 차례로 돌립니다.

## 구조

- `src/lib/data.ts`: 데이터와 CSV
- `src/lib/field.ts`: 온도장 계산, 등온선과 전선 그리기
- `src/lib/scenes.ts`: 스크롤로 움직이는 챕터 장면(전선, 노을, 바람)
- `src/components/report/`: 챕터, 지도, 추세 차트, 단계 예보, 기준 표, 단가, 자료 받기
- `src/app/globals.css`: 색, 서체, 레이아웃

서체는 Gasoek One과 IBM Plex Sans KR(모두 SIL OFL)입니다.
