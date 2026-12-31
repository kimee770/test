import { Chapter } from "@/components/report/Chapter";
import { CriteriaTable } from "@/components/report/CriteriaTable";
import { DayForecast } from "@/components/report/DayForecast";
import { PriceShift } from "@/components/report/PriceShift";
import { ScrollCues } from "@/components/report/ScrollCues";
import { TakeHome } from "@/components/report/TakeHome";
import { TrendChart } from "@/components/report/TrendChart";
import { WeatherMap } from "@/components/report/WeatherMap";
import { AVERAGE, CRITERIA, LAST, PRICES, STAGES, STATIONS, TOOLS } from "@/lib/data";

const NAV = [
  ["#trend", "열두 달"],
  ["#day", "하루"],
  ["#choice", "도구"],
  ["#price", "단가"],
  ["#outlook", "전망"],
];

export default function Home() {
  const first = Math.round(AVERAGE.paid[0]);
  const last = Math.round(AVERAGE.paid[LAST]);
  const byHeat = [...STATIONS].sort((a, b) => b.paid[LAST] - a.paid[LAST]);
  const hottest = byHeat[0];
  const coolest = byHeat[byHeat.length - 1];

  const degree = (month: number) => `${Math.round(AVERAGE.paid[month])}°`;
  const heat = (name: string) => `${STAGES.find((x) => x.name === name)?.heat}°`;
  const score = (tool: string, criterion: (typeof CRITERIA)[number]) =>
    `${TOOLS.find((x) => x.name === tool)?.scores[CRITERIA.indexOf(criterion)]}%`;
  const price = (name: string) => {
    const x = PRICES.find((item) => item.name === name);
    return x ? `${x.before}만원에서 ${x.after}만원으로` : "";
  };

  return (
    <>
      <ScrollCues />
      <header className="top">
        <a href="#map" className="brand">작업실 기상도</a>
        <nav aria-label="본문">
          {NAV.map(([href, label]) => (
            <a key={href} href={href}>{label}</a>
          ))}
        </nav>
        <a href="#data" className="get">자료 받기</a>
      </header>

      <main>
        <WeatherMap />

        <section className="summary">
          <p className="lede">
            1월에 <span><mark className="cold">{first}°</mark>였던</span> 작업실은 12월에 <span><mark className="warm">{last}°</mark>가</span> 되었습니다.
            가장 더운 곳은 {hottest.name}({hottest.paid[LAST]}°), 가장 서늘한 곳은 {coolest.name}({coolest.paid[LAST]}°)입니다.
          </p>
          <dl className="legend">
            <div>
              <dt><span className="sym-degree">1°</span></dt>
              <dd>작업 100건 중 AI를 쓴 작업 1건. 78°라면 100건 중 78건입니다.</dd>
            </div>
            <div>
              <dt>
                <svg viewBox="0 0 84 30" width="84" height="30" aria-hidden="true">
                  <path d="M0 15h84" stroke="#131B33" strokeWidth="2.5" />
                  <path d="M10 15 20 0l10 15z" fill="#2450C4" />
                  <path d="M52 15a10 10 0 0 0 20 0z" fill="#D93A2B" />
                </svg>
              </dt>
              <dd>전선. 그달의 평균 온도가 지나는 자리입니다. 선을 넘으면 평균보다 덥거나 춥습니다.</dd>
            </div>
            <div>
              <dt><span className="sym-dot" /></dt>
              <dd>관측소. 지도에서 누르면 그 분야의 온도와 1월 이후 변화를 아래 막대에서 읽을 수 있습니다.</dd>
            </div>
          </dl>
        </section>

        <Chapter
          scene="fronts"
          title="전선 셋이 지나갔다"
          steps={[
            { label: `1월 ${degree(0)}`, text: "한랭전선. 의뢰받은 일에는 다들 AI를 아꼈습니다." },
            { label: `7월 ${degree(6)}`, text: "온난전선. 여름을 지나며 여섯 분야가 모두 1월보다 더워졌습니다." },
            { label: `10월 ${degree(9)}`, text: "폐색전선. 뒤따르던 의뢰 작업이 개인 작업을 따라잡았습니다." },
          ]}
        />

        <section className="sheet" id="trend">
          <div className="head">
            <h2>10월, 의뢰 작업이 개인 작업을 앞질렀다</h2>
            <p>연초에는 혼자 하는 작업에서 먼저 써 보고 의뢰받은 일에는 아꼈습니다. 가을에 순서가 뒤집혔습니다. 일러스트만 반대로, 개인 작업의 온도가 34°에서 26°로 내려갔습니다.</p>
          </div>
          <TrendChart />
        </section>

        <Chapter
          scene="dusk"
          title="하루 안에도 계절이 있다"
          steps={[
            { label: `조사 ${heat("조사")}`, text: "해가 가장 높은 때. 자료를 모으는 일은 대부분 기계와 합니다." },
            { label: `제작 ${heat("제작")}`, text: "해 질 녘. 반복은 맡기고 마감은 손으로 합니다." },
            { label: `의뢰 접수 ${heat("의뢰 접수")}`, text: "밤. 사람을 만나는 일에는 거의 쓰지 않습니다." },
          ]}
        />

        <DayForecast>
          <div className="head">
            <h2>조사는 한낮, 의뢰 접수는 새벽</h2>
            <p>프로젝트 하나를 여덟 단계로 나누면 온도 차가 큽니다. 자료를 다루는 단계는 뜨겁고 사람을 만나는 단계는 서늘합니다. 단계를 눌러 보세요.</p>
          </div>
        </DayForecast>

        <Chapter
          scene="wind"
          title="바람의 방향이 정해졌다"
          steps={[
            { label: `음성 ${score("음성", "저작권 안심")}`, text: "흩어진 바람. 음성 도구는 저작권 걱정이 없는지부터 봅니다." },
            { label: `코드 ${score("코드", "기존 도구 연결")}`, text: "모이는 바람. 코드 도구는 쓰던 환경에 붙는지를 봅니다." },
            { label: "브랜드 가이드", text: `한쪽으로 부는 바람. 판단이 드는 일의 값이 ${price("브랜드 가이드")} 올랐습니다.` },
          ]}
        />

        <section className="choice" id="choice">
          <div className="head">
            <h2>고르는 이유는 도구마다 다르다</h2>
            <p>이미지 도구는 세밀한 제어를, 음성 도구는 저작권을, 코드 도구는 쓰던 환경과의 연결을 봅니다. 기준을 누르면 많이 꼽은 순서로 다시 줄을 섭니다.</p>
          </div>
          <CriteriaTable />
        </section>

        <section className="sheet" id="price">
          <div className="head">
            <h2>판단이 드는 일은 올랐고, 판이 정해진 일은 내렸다</h2>
            <p>납품물 한 건의 중간값입니다. 브랜드 가이드와 삽화처럼 정답이 없는 일의 값이 올랐고, 랜딩 페이지와 로고처럼 틀이 있는 일은 내렸습니다.</p>
          </div>
          <PriceShift />
        </section>

        <section className="outlook" id="outlook">
          <h2>2027년 예보</h2>
          <ol data-cue="">
            <li>
              <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="13" /><path d="M32 4v9M32 51v9M4 32h9M51 32h9M12 12l6.5 6.5M45.5 45.5 52 52M52 12l-6.5 6.5M18.5 45.5 12 52" /></svg>
              <h3>영상과 웹은 맑고 더움</h3>
              <p>두 분야는 상반기에 80° 부근에서 멈출 것으로 봅니다. 남은 20건은 아껴 둔 손일입니다.</p>
            </li>
            <li>
              <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 46a11 11 0 0 1 1-22 15 15 0 0 1 28-1 12 12 0 0 1 0 23z" /></svg>
              <h3>사운드와 3D는 구름 뒤 갬</h3>
              <p>저작권 기준이 정리되는 속도에 달렸습니다. 계약서 한 줄이 기온을 바꿉니다.</p>
            </li>
            <li>
              <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 24h34a8 8 0 1 0-8-8M6 34h46a8 8 0 1 1-8 8M6 44h22a7 7 0 1 1-7 7" /></svg>
              <h3>일러스트는 선선함이 이어짐</h3>
              <p>손으로 그린 것을 찾는 의뢰가 값을 받칩니다. 차가운 공기가 약점이 아닌 유일한 분야입니다.</p>
            </li>
          </ol>
        </section>

        <section className="data" id="data">
          <h2>숫자를 가져가세요</h2>
          <p>지도와 차트에 쓴 값을 표 하나로 묶었습니다.</p>
          <TakeHome />
        </section>
      </main>

      <footer>
        <p>작업실 기상도 2026</p>
        <p>이 페이지의 수치, 순위, 전망은 모두 화면 구성을 위해 만든 예시이며 실제 조사 결과가 아닙니다.</p>
      </footer>
    </>
  );
}
