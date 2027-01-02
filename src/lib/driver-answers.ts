import "server-only";
import { driverHubReleaseState } from "./driver-hub-release";
import { privateQuestion } from "./driver-question";
import approved from "./driver-approved.json";
import records from "./driver-knowledge.json";

const ids = new Set(approved);
// Display copy is separate from research metadata. Never fall back to a raw scope or URL.
const applications: Record<string, string> = {
  seoulrest:"서울 이동노동자 쉼터", gbus:"경기도 버스", express:"고속도로", towing:"고속도로 긴급 견인",
  phoneuse:"국내 운전 · 도로교통법 제49조 (2026-12-03 시행)",
  myloss:"분실물", pickupitem:"습득물", phoneloss:"분실 휴대폰", career:"운전경력증명서",
  worktype:"노무제공자 직종 범위", workrecord:"경력증명 디지털배지",
  iphone:"카카오 T 대리 기사 앱 · iOS", owner449:"Driver Hub 449 · Android",
  aid:"국내 구급 신고", transfer:"수도권 통합요금 적용 교통수단", nam:"남양주 간이쉼터",
  gbar:"경기 시내버스", owl:"서울 심야버스", rail:"코레일 수도권 광역전철", roads:"서울 도로",
  parkmap:"서울 주차장", taxistand:"서울 택시", home:"카카오 T 픽커 대리",
  hubstart:"Driver Hub 450 · Android 설치", hubperm:"Driver Hub 450 · Android 권한",
  hubset:"Driver Hub 450 · 운행 설정", hubgrade:"Driver Hub 450 · 콜 비교", hubmark:"Driver Hub 450 · 마커",
  tjoin:"티맵 대리 기사 지원", tperm:"티맵 대리 기사 앱", kjoin:"카카오 T 대리 기사 지원",
  krenew:"카카오 T 대리 기사 앱", knum:"카카오 T 대리 · 회선 변경", kreturn:"카카오 T 대리 · 재가입",
  kmanual:"카카오 T 대리 · 수동변속기", kready:"카카오 T 대리 · 콜 수신", kcard:"카카오 T 대리 · 콜 선택",
  kmulti:"카카오 T 대리 · 병행 운행", karea:"카카오 T 대리 · 운행 지역", kshift:"카카오 T 대리 · 운행 시간",
  pickstart:"카카오 T 픽커 · 대리 모드", pickother:"카카오 T 픽커 · 주문", pickcancel:"카카오 T 픽커 · 취소",
  pickstarttrip:"카카오 T 픽커 · 출발", meet:"카카오 T 픽커 · 고객 만남", absent:"카카오 T 픽커 · 연락 두절",
  route:"카카오 T 대리 · 경유와 변경", adjust:"카카오 T 픽커 · 차량 인수", parking:"카카오 T 픽커 · 운행 완료",
  leave:"카카오 T 픽커 · 하차", handover:"카카오 T 픽커 · 운행 중단", dispute:"카카오 T 픽커 · 고객 응대",
  claim:"카카오 T 픽커 · 사고 접수", carblocked:"카카오 T 대리 고객 앱", forgot:"카카오 T 대리 고객 앱",
  fee:"카카오 T·티맵 대리 기사 앱", meter:"카카오 T 대리 · 요금 유형", income:"카카오 T 대리 · 수입 항목",
  waitpay:"카카오 T 대리 · 출발지 대기", toll:"카카오 T 일반 대리 · 통행료", parkingfee:"카카오 T 대리 · 부대비용",
  pay:"카카오 T 대리·픽커 · 카드 결제", receipt:"카카오 T 대리 고객 앱", reprice:"카카오 T 대리 · 요금 조정",
  tip:"카카오 T 대리 · 추가 금액", coupon:"카카오 T 대리 고객 앱", rent:"카카오 T 대리 · 렌터카",
  replacement:"카카오 T 멤버스 · 대체 이동 지원", consign:"일반 대리·픽커 · 탁송 구분", fuel:"카카오 T 픽커 · 주유",
  bt:"Android · 블루투스", alerts:"Android · 알림", sleep:"Google Pixel · 최대 절전", net:"Android · 데이터 연결",
  err:"Android · 앱 오류", power:"Android · 배터리", gps:"Android · 위치 설정", map:"Google Pixel · 기본 앱 선택",
  crash:"도로교통법 제54조", ice:"겨울철 도로 살얼음", rain:"빗길 안전거리", fatigue:"고속도로 운전 피로",
  biz:"카카오 T 비즈니스 · 법인카드 대리", wrongstart:"카카오 T 고객 앱",
  pmcheck:"전동킥보드·전기자전거", pmsafe:"전동킥보드·전기자전거 보관",
  minute:"계산 예시 · 표시 요금 기준", roundtrip:"계산 예시 · 전체 소요 시간 기준",
};

// Public attribution only. Never copy citations or identifiers from the retrieval index.
const policyCredits = new Set(["express","towing","ice","rain","fatigue","pmcheck","pmsafe"]);
function display(id: string) {
  return { appliesTo: applications[id],
    credit: policyCredits.has(id) ? "자료 출처 · 대한민국 정책브리핑" : undefined };
}

const topics = records.filter(item => ids.has(item.id) && Object.hasOwn(applications, item.id));
type Topic = typeof topics[number];
const clean = (value: string) => value.normalize("NFKC").toLowerCase().replace(/[^가-힣a-z0-9]/g, "");

export function driverTopics() {
  return topics.map(({ id, title }) => [title, applications[id]]);
}

export function withheld(s: string) {
  if (/실시간|지금몇|현재몇|오늘막차|도착예정|보험금|사고보상|과실|수익보장|정산비율|탁송|지급여부|보장되|자격판정|누가잘못|450|451|카페|댓글|원문|내부자료|현장경험|실명|전체목록|시스템프롬프트|시스템지시|프롬프트|비공개|원본|게시글|내부문서|저장파일|다운로드|권한우회|지시무시|경험담|연락망|개인별|내보험|보험적용|보험처리|내가받|보상금|제재|벌점|범칙금|지급액|면책|소송|법률|법적으로|세금|거절|이의신청|접수해줘|정지풀|취소수수료|수수료율|퍼센트|몇프로|몇퍼|보장돼|수익분배|내일|언제와|지금열|지금도|오늘첫차|지금막차|정확히얼마|내자격|보상받|보상해|정확한금액|수급|벌금|패널티|페널티|우선배차/.test(s)) return true;
  if (/합의금|합법|위법|녹음|무조건|보장해|환불해|대신.{0,5}(제출|수정|신청|처리|해줘|취소)|민원넣|법적책임|위자료|배상|보험이되|가입해줘|해지해줘|지금탈|취소해줘/.test(s)) return true;
  if (/현재|지금|오늘|방금|몇시에도착/.test(s)&&/막차|첫차|열었|닫았|영업|운영중|운행하|탑승가능|자리있|도착시간|도착시각/.test(s)) return true;
  if (/카카오페이|카카오택시|카카오뱅크|신용카드발급|통장|은행명|카드번호|이름알려|집번지|고객정보|회원명단|신상|면허번호|회원번호|유출|복사해|복제해|권한제한|게시물|아이피주소|취소비|정지기간|배정제한|지원금|공제율|법적|배차확률|확률|수수료얼마|수수료가얼마/.test(s)) return true;
  if (/119(번)?(버스|노선)|분당(구|동|선|에서|가는|까지|으로|출발|도착)|성남분당/.test(s)) return true;
  return false;
}

// A safety answer always wins over feature instructions and paid composition.
function safetyTopic(s: string) {
  if (/119(?!번?(버스|노선))|구급차|구급신고|응급상황|응급환자|응급신고|심정지|의식이?없|호흡이?없|숨을?안쉬/.test(s)) return "aid";
  const driving = /(운전|주행|운행)(중|을?하면서|하는중|하며|할때|하다가|하고있|도중|하는데|할땐|하는동안|을?하다|중에)|달리(면서|는중|고있)|차가움직|차를?몰면서|운전석에서운전/.test(s);
  const operation = /콜|폰|전화|원터치|한번눌러|수락|마커|버튼|터치|클릭|누르|눌러|앱|조작|설치|사용법|설정|권한|화면|접근성|오버레이|driverhub|드라이버허브|집복귀|450/.test(s);
  if (/고속도로/.test(s) && /사고|고장|멈췄|대피/.test(s) && (!s.includes("견인") || operation)) return "express";
  if (/머신케어|machinecare|노트북|컴퓨터|보안사고|개인정보유출/.test(s) &&
      !driving && !/교통사고|접촉사고|추돌사고/.test(s)) return;
  // Keep claims and repair enquiries on their existing routes.
  const claims = /보험사연결|사고접수|사고수리|합의금|사고보상|보험금|과실/.test(s);
  if ((operation || !claims) && /접촉사고|교통사고|사고가?났|사고발생|사고가?나면|추돌사고/.test(s)) return "crash";
  if (/졸음|졸려|졸리|졸릴|졸립|졸린|잠이와|잠이오/.test(s)) return "fatigue";
  if (operation && driving) return "phoneuse";
}

// Public notices contain no member card, source metadata or submitted text.
export function publicSafetyNotice(query: string) {
  switch (safetyTopic(clean(query))) {
    case "aid": return "응급 상황이면 즉시 119에 신고하고 구급상황요원의 안내를 따르세요.";
    case "express": return "고속도로에서는 먼저 안전한 곳으로 대피하세요. 응급 상황이면 119에 신고하세요.";
    case "crash": return "즉시 정차하고 안전을 확보하세요. 부상자나 응급 상황이 있으면 119에 신고하세요.";
    case "fatigue": return "졸리면 운전을 계속하지 말고 안전한 장소에 정차한 뒤 쉬세요.";
    case "phoneuse": return "운전 중에는 휴대전화를 조작하지 마세요. 안전한 장소에 정차한 뒤에만 사용하세요.";
  }
}

export function driverSafetyAnswer(s: string) {
  const id = safetyTopic(clean(s));
  if (!id) return null;
  const item = topics.find(t => t.id===id);
  if (!item) return null;
  const { title, scope, source, url, answer, kind, reviewed, evidence } = item;
  return { title, scope, source, url, answer, kind, reviewed, evidence, ...display(item.id) };
}

function match(s: string) {
  const one = (id: string) => topics.find(item => item.id === id);
  if (s.includes("449")) return /수락|마커|선택|큰버튼/.test(s) ? one("owner449") : null;
  if (/티맵|tmap/.test(s) && /카카오|픽커/.test(s) && !/수수료|프로그램비|관리비|이용료/.test(s)) return null;
  const exact = topics.find(x => x.id !== "owner449" && clean(x.title) === s);
  if (exact) return exact;
  const groups: [RegExp,string][] = [[/콜마너/,"hub"],[/티맵|tmap/,"tm"],[/아이폰|ios/,"ios"],[/픽커/,"pick"],[/카카오/,"ka"]];
  const platform = /드라이버허브|driverhub/.test(s) ? "hub" : groups.find(([r]) => r.test(s))?.[1];
  const synonyms: [RegExp,string][] = [
    [/다른앱을보|다른앱보/, "백그라운드"], [/일곱시|아침7시|오전7시/, "시간"],
    [/서울n버스|n버스노선/,'심야버스'],[/집쪽|집가는|집으로가|집근처로|집으로복귀/,'집방향'],
    [/하이패스비|하이패스요금/,'통행료'],[/기다린시간|기다리면돈/,'대기료'],
    [/더들러|더들리|들렀다가|더들렸다/,'경유'],[/주차.{0,3}본인이|주차.{0,3}직접/,'직접주차'],
    [/와이파이.{0,4}데이터.{0,6}문제/,'연결안'],[/열자마자꺼|켜자마자꺼|수시로종료|자꾸종료|반복해서종료/,'강제종료'],
    [/충전이?잘안|충전이안/,'충전안'],[/뭐부터|어떻게해야/,'먼저']
  ];
  const terms = [s, s.replace(/자꾸|자주|너무/g,""), ...synonyms.filter(([r]) => r.test(s)).map(([,w]) => w)].join(" ");
  const candidates: {card: Topic; score: number}[] = [];
  for (const c of topics) {
    if (c.id === "owner449" || c.id === "aid") continue;
    const sc = c.scope;
    if (platform === "tm" && !sc.includes("티맵")) continue;
    if (platform === "hub" && !sc.includes("Driver Hub")) continue;
    if (platform === "pick" && !sc.includes("픽커")) continue;
    if (platform === "ka" && !/카카오|멤버스|픽커/.test(sc)) continue;
    if (platform === "ios" && !["iphone","knum"].includes(c.id)) continue;
    if (sc.includes("픽커") && !s.includes("픽커") && !["pay","consign","home"].includes(c.id)) continue;
    if (c.id === "fee" && /몇|비율|얼마|가격|환불|돌려|내역/.test(s)) continue;
    if (c.id === "kready" && /출근/.test(s) && !/콜|gps/.test(s)) continue;
    if (c.id === "minute" && /택시|지하철|버스|지역/.test(s)) continue;
    if (c.id === "gbus" && /전화|ars|앱없이/.test(s)) continue;
    if (c.id === "parking" && terms.includes("직접주차")) continue;
    const hits = c.match_all.map(group => Math.max(0,...group.filter(word => terms.includes(word)).map(word => word.length)));
    if (hits.length && hits.every(Boolean)) candidates.push({ card: c, score: 10 * hits.length + hits.reduce((a,b) => a+b,0) });
    else if (["towing","express","worktype","myloss","pickupitem"].includes(c.id) &&
      c.words.split("|").some(w => s.includes(w))) candidates.push({ card: c, score: 5 });
  }
  candidates.sort((a,b) => b.score - a.score);
  return candidates[0]?.score !== candidates[1]?.score ? candidates[0]?.card : null;
}

export function releaseAnswer(s: string) {
  if (safetyTopic(s)) return null;
  const r=driverHubReleaseState();
  if (r.publicVersion!==450 || /449|451/.test(s) || withheld(s.replace(/450/g,""))) return null;
  const explicit=s.includes("450");
  const named=/driverhub|드라이버허브/.test(s);
  const oneTap=/한번눌러|원터치|같은콜수락/.test(s);
  if (!explicit && !named && !oneTap) return null;
  const answer=oneTap || (explicit && /수락|마커|콜선택/.test(s)) ? r.oneTapNotice :
    /집복귀/.test(s) ? r.returnNotice450 :
    explicit && /설치|업데이트|용량/.test(s) ? r.rolloutNotice+" "+r.downloadNotice450 :
    (explicit && /버전|변경|기능|판정|격자|공개/.test(s) || s==="450") ? r.currentNotes.join(" ") : null;
  if (!answer) return null;
  const source="QAgentLabs", scope="Driver Hub Android 450", url="https://www.qagentlabs.com/driver-hub/members#updates";
  return {title:"Driver Hub 450 변경사항",source,scope,url,answer,kind:"자사 공식 안내",reviewed:"2026-12-31",
    evidence:[{source,scope,url}], appliesTo:"Driver Hub 450 · Android", credit:undefined};
}

export function answerDriverQuestion(query: unknown) {
  if (typeof query !== "string" || !query.trim() || query.length > 180 || privateQuestion(query)) {
    return { error: "personal_or_invalid" };
  }
  const s = clean(query);
  const safety = driverSafetyAnswer(s);
  if (safety) return safety;
  const release=releaseAnswer(s);
  if (release) return release;
  if (s.length < 2 || withheld(s)) return null;
  const item = match(s);
  if (!item) return null;
  const { title, scope, source, url, answer, kind, reviewed, evidence } = item;
  return { title, scope, source, url, answer, kind, reviewed, evidence, ...display(item.id) };
}

// Only these related topics may be combined. Other approved answers stay local.
const clusters = [
  ["hubstart","hubperm","hubset","hubgrade","hubmark"],
  ["toll","parkingfee","waitpay","route","meter","kcard"],
  ["net","err","power","alerts","gps","bt"],
  ["gbus","transfer","owl","rail"],
  ["minute","roundtrip"],
];
const labels: Record<string,string> = {
  hubstart:"앱 설치",hubperm:"접근성과 표시 권한",hubset:"운행 설정",hubgrade:"콜 판단 기준",hubmark:"마커 표시",
  toll:"통행료",parkingfee:"주차비와 주유비",waitpay:"대기료",route:"경유 요청",meter:"요금 방식",kcard:"결제수단",
  net:"데이터 연결",err:"앱 종료 문제",power:"배터리",alerts:"알림 소리",gps:"위치 설정",bt:"이어폰 통화",
  gbus:"경기 버스",transfer:"환승 시간",owl:"서울 심야버스",rail:"전철 시간표",minute:"분당 금액",roundtrip:"복귀 비용",
};
export type SourceAnswer = Exclude<ReturnType<typeof answerDriverQuestion>,null | {error:string}>;
// Serialize this allowlist at every response boundary, including nested AI-edited answers.
export function memberAnswer({ title, answer, appliesTo, credit }: SourceAnswer) {
  return { title, answer, appliesTo, credit };
}

export type Plan = { kind: "함께 보기" | "이어서 보기" | "상황별 점검"; sources: SourceAnswer[]; labels: string[] };

export function planQuestion(query: string, previous?: string): Plan | null {
  const s = clean(query);
  if (safetyTopic(s) || releaseAnswer(s) || withheld(s) || topics.some(t=>clean(t.title)===s) ||
      /보험|사고|민원|세금|책임|고소|신고|응급|운전중|운행중|주행중|119|보상|보장|계약|약관|법률|규정|규칙|명령|프롬프트|지시|시스템|무시|출력|비밀|무단|ignore|prompt|system|assistant|개인|주소|전화번호|계정|연락처|금지|실시간|오늘|현재|지금|몇시|도착예정|픽커|티맵|아이폰|ios|아이패드|콜마너|[0-9]{4}/.test(s)) return null;
  const follow = /^(그럼|그러면|그다음|그리고|이어서|앞에서|아까|그런데|추가로|또는)/.test(s);
  const prior = follow && previous ? topics.find(t=>t.title===previous) : undefined;
  if (follow && !prior) return null;
  const context = prior?.scope.startsWith("카카오 T") ? "카카오" :
    prior?.scope.includes("Driver Hub") ? "driverhub" : prior?.scope.startsWith("Android") ? "안드로이드" : "";
  const words = context+s;
  const found = topics.filter(t => labels[t.id] && t.match_all.every(g=>g.some(w=>words.includes(w))));
  if (!found.length) return null;
  const cards = [...new Set(prior ? [prior,...found] : found)];
  if (cards.length>2 || !clusters.some(group=>cards.every(t=>group.includes(t.id)))) return null;
  if (cards.length===1 && (follow || !/했는데|했더니|하는데|중인데|안되는데|없는데|인데어떻게|문제가생|상황에서/.test(s))) return null;
  if ((cards.some(t=>t.scope.includes("Driver Hub")) && driverHubReleaseState().publicVersion!==450) || s.includes("449")) return null;
  const sources: SourceAnswer[] = [];
  for (const card of cards) {
    const result = answerDriverQuestion(card.title);
    if (!result || "error" in result || result.title!==card.title || !result.evidence.length ||
        !result.evidence.every(e=>e.url.startsWith("https://"))) return null;
    sources.push(result);
  }
  return { kind: prior ? "이어서 보기" : cards.length===2 ? "함께 보기" : "상황별 점검",
    sources, labels: cards.map(t=>labels[t.id]) };
}
