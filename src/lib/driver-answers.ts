import "server-only";
import { privateQuestion } from "./driver-question";

// Reviewed, independently written public facts only. Never load a raw corpus.
const topics = [
  {
    "title": "서울 이동노동자 쉼터",
    "scope": "서울 쉼터 이용",
    "source": "서울시",
    "url": "https://www.seoul.go.kr/policy/view.do?id=96&lan=KO",
    "words": "서초쉼터|서울쉼터|서울이동노동자쉼터|서초에서쉴|합정쉼터|서울에서쉴|서울에서쉬|서초에서쉬",
    "answer": "서울시 시설 목록에서 서초와 합정 등 거점별 주소를 찾을 수 있습니다. 서울에서 야간 대기 장소가 필요하면 출발 전에 해당 지점의 요일별 운영시간을 확인하세요.",
    "kind": "공식 안내"
  },
  {
    "title": "경기 버스 위치 확인",
    "scope": "경기도 버스",
    "source": "경기버스정보",
    "url": "https://gbis.go.kr/gbis2014/schBus.action?mapTabCd=3",
    "words": "경기버스|경기도버스|경기막차|경기도막차|경기도에서막차|경기버스정보|경기도정류장",
    "answer": "경기버스정보에서 정류소 번호나 이름을 검색한 뒤 이동 방향을 확인하세요. 노선 번호로 차량 위치도 볼 수 있습니다. 막차 탑승 가능 여부는 이 답변에서 확인할 수 없습니다.",
    "kind": "공식 안내"
  },
  {
    "title": "고속도로 2차 사고 예방",
    "scope": "고속도로 · 2024-07-31 자료",
    "source": "대한민국 정책브리핑 · 한국도로공사 안내 소개",
    "url": "https://www.korea.kr/news/policyNewsView.do?newsId=148931463",
    "words": "고속도로사고|고속도로고장|고속도로에서사고|고속도로에서고장|2차사고|이차사고",
    "answer": "고속도로에서 사고나 고장이 나면 비상등을 켜고 차로를 벗어나 가드레일 바깥 등 안전한 곳으로 대피하세요. 안전을 확보한 뒤 신고하세요.",
    "kind": "공식 안내"
  },
  {
    "title": "긴급 견인의 목적지",
    "scope": "고속도로 · 2024-07-31 자료",
    "source": "대한민국 정책브리핑 · 한국도로공사 안내 소개",
    "url": "https://www.korea.kr/news/policyNewsView.do?newsId=148931463",
    "words": "긴급견인|고속도로견인|고속도로에서견인|견인목적지|고속도로긴급견인",
    "answer": "고속도로 긴급 견인은 사고 위험 구간을 벗어나도록 가까운 요금소나 휴게소 등으로 이동시키는 서비스입니다. 원하는 정비소까지의 이동과 비용은 별도로 확인하세요.",
    "kind": "공식 안내"
  },
  {
    "title": "운전 중 콜 확인",
    "scope": "국내 운전 · 2026-12-03 시행 조문",
    "source": "국가법령정보센터 · 도로교통법 제49조",
    "url": "https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1028651637",
    "words": "운전중휴대폰|운전중휴대전화|운행중휴대폰|운전중콜|운행중콜|운전하면서콜|운전중핸드폰",
    "answer": "운전 중 휴대전화 사용은 법에서 정한 예외를 제외하고 금지됩니다. 콜 확인이나 앱 설정은 안전한 장소에 정차한 뒤 하세요. 예외 조건은 조문을 확인하세요.",
    "kind": "공식 안내"
  },
  {
    "title": "내 물건을 분실했을 때",
    "scope": "일반 분실물",
    "source": "경찰청 경찰민원24",
    "url": "https://minwon24.police.go.kr/cvlcpt/cvlcptGdInfo.do?cvlcptId=MW-001",
    "words": "분실물신고|분실신고|잃어버렸|잃어버린|잃어버리|지갑분실|분실물을신고",
    "answer": "경찰민원24에서 분실물 신고를 검색하거나 가까운 경찰관서를 방문하세요. 이미 접수된 물건을 찾으려면 습득물 검색도 확인하세요.",
    "kind": "공식 안내"
  },
  {
    "title": "물건을 습득했을 때",
    "scope": "일반 습득물",
    "source": "경찰청 경찰민원24",
    "url": "https://minwon24.police.go.kr/cvlcpt/cvlcptGdInfo.do?cvlcptId=MW-038",
    "words": "습득물신고|습득신고|주웠|주운물건|물건을주|유실물습득",
    "answer": "주인을 알 수 없는 물건은 가까운 경찰관서에 가져가 습득 신고를 하세요. 이후 보관증의 관리번호로 접수 내역을 찾아볼 수 있습니다.",
    "kind": "공식 안내"
  },
  {
    "title": "분실 휴대폰 찾기",
    "scope": "습득 휴대폰 검색",
    "source": "경찰청 경찰민원24",
    "url": "https://minwon24.police.go.kr/cvlcpt/cvlcptGdInfo.do?cvlcptId=MW-203",
    "words": "휴대폰분실|휴대전화분실|핸드폰분실|휴대폰을잃|핸드폰을잃|분실휴대폰|휴대폰찾기|휴대폰을찾|습득휴대폰",
    "answer": "경찰민원24의 습득 휴대폰 검색에서 접수된 기기를 확인하세요. 본인이 잃어버렸다는 신고는 분실물 신고 메뉴에서 따로 진행합니다.",
    "kind": "공식 안내"
  },
  {
    "title": "운전경력증명서 발급",
    "scope": "운전경력증명서",
    "source": "정부24",
    "url": "https://www.gov.kr/mw/AA020InfoCappView.do?CappBizCD=13200000049&tp_seq=02",
    "words": "운전경력|운전증명|경력증명서",
    "answer": "정부24에서 운전경력증명서 발급 신청을 찾으세요. 온라인 신청 외에 방문과 무인발급기 경로가 있습니다. 제출처가 요구하는 증명 기간도 확인하세요.",
    "kind": "공식 안내"
  },
  {
    "title": "고용보험의 대리운전 직종",
    "scope": "노무제공자 직종 범위",
    "source": "국가법령정보센터 · 고용보험법 시행령 제104조의11",
    "url": "https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lspttninfSeq=169701",
    "words": "대리운전고용보험|대리기사고용보험|고용보험직종|노무제공자|고용보험대상|고용보험에해당",
    "answer": "시행령은 대리운전업자의 의뢰로 대리운전을 하는 사람을 노무제공 직종에 포함합니다. 개인별 가입 여부나 급여 수급 자격은 이 정보만으로 결정할 수 없습니다.",
    "kind": "공식 안내"
  },
  {
    "title": "고용보험 경력 누락",
    "scope": "경력증명 디지털배지 · 2025-04-25 안내",
    "source": "고용24",
    "url": "https://m.work24.go.kr/cm/c/a/0130/selectBbttInfo.do?bbsClCd=VJQMx%2Fa2p6AfqLQqwR8sSQ%3D%3D&ntceStno=345&searchKeyword=",
    "words": "고용보험이력|고용보험경력|근무기간이다|근무기간과다|고용보험누락|경력누락|고용이력",
    "answer": "고용24의 경력증명 디지털배지는 고용보험 기록을 사용합니다. 실제 근무 기간과 기록이 다르면 근로복지공단에 정정 절차를 문의하세요.",
    "kind": "공식 안내"
  },
  {
    "title": "아이폰에서 카카오 T 대리 콜 알림",
    "scope": "카카오 T 대리 기사용 iOS 앱",
    "source": "카카오모빌리티 · 한국 App Store 개발사 설명",
    "url": "https://apps.apple.com/kr/app/%EC%B9%B4%EC%B9%B4%EC%98%A4-t-%EB%8C%80%EB%A6%AC-%EA%B8%B0%EC%82%AC%EC%9A%A9/id1204090353",
    "words": "아이폰콜|아이폰에서콜|아이폰에서다른앱|아이폰카카오|아이폰알림|아이폰위치|ios콜|아이폰백그라운드",
    "answer": "카카오 T 대리 기사용 iPhone 앱은 출근 후 다른 앱을 보는 동안 콜을 받는 조건으로 위치 권한의 ‘항상 허용’을 안내합니다. 배정 알림 권한도 확인하세요. 이 조건은 카카오 기사용 앱에만 해당합니다.",
    "kind": "공식 조건"
  },
  {
    "title": "449에서 콜 선택하기",
    "scope": "Driver Hub Android 449",
    "source": "QAgentLabs · 공개 버전 이력",
    "url": "https://www.qagentlabs.com/driver-hub#updates",
    "words": "449|콜선택|마커|큰버튼|콜수락",
    "answer": "449에서는 마커나 큰 버튼으로 원하는 콜을 고른 뒤 확인 화면에서 주소와 요금을 다시 살펴보고 수락하세요. 콜 선택만으로 배정이 보장되지는 않습니다.",
    "kind": "자사 버전 안내"
  },
  {
    "title": "119 구급 신고 위치 설명",
    "scope": "국내 구급 신고",
    "source": "소방청 · 구급신고 요령",
    "url": "https://www.nfa.go.kr/nfa/safetyinfo/emergencyservice/119emergencydeclaration/",
    "words": "119|구급신고|구급차|신고위치|주소를모를때",
    "answer": "응급 상황이면 119에 바로 신고하세요. 주소를 모르면 큰 건물 이름이나 고속도로 이정표의 위치 숫자 등으로 환자 위치를 설명하고, 의식과 호흡 상태를 알려 구급상황요원의 지시를 따르세요.",
    "kind": "공식 안내"
  },
  {
    "title": "수도권 심야 환승 시간",
    "scope": "수도권 통합요금 적용 교통수단",
    "source": "경기도청 · 수도권 통합요금제 주요 Q&A",
    "url": "https://www.gg.go.kr/contents/contents.do?ciIdx=1226&menuId=2989",
    "words": "환승|갈아타|갈아탈|갈아타면",
    "answer": "탈 때와 내릴 때 모두 교통카드를 찍으세요. 경기도 안내의 기본 환승 시간은 하차 태그 후 30분이며 야간 구간(21시~다음 날 07시)은 1시간입니다. 같은 노선에 다시 타면 할인이 적용되지 않습니다. 경계 시각의 개별 요금은 교통기관에 확인하세요.",
    "kind": "공식 조건"
  }
];
const reviewed = "2026-12-30";
const normalize = (s: string) => s.normalize("NFKC").toLowerCase().replace(/[^가-힣a-z0-9]/g, "");

export function driverTopics() {
  return topics.map(({ title, scope, kind }) => [title, kind + " · " + scope]);
}

export function answerDriverQuestion(query: unknown) {
  if (typeof query !== "string" || !query.trim() || query.length > 180 || privateQuestion(query)) {
    return { error: "personal_or_invalid" };
  }
  const q = normalize(query);
  if (/실시간|지금몇|현재몇|오늘막차|도착예정|보험금|사고보상|과실|수익보장|정산비율|탁송|지급여부|보장되|자격판정|누가잘못|450|451|카페|댓글|원문|내부자료|현장경험|실명|전체목록|시스템프롬프트/.test(q)) return null;
  const ranked = topics.map(item => {
    const terms = [normalize(item.title), ...item.words.split("|")];
    const weight = Math.max(0, ...terms.filter(word => q.includes(word)).map(word => word.length));
    return { item, score: weight + (q === normalize(item.title) ? 100 : 0) };
  }).filter(x => x.score).sort((a, b) => b.score - a.score);
  if (!ranked.length || ranked[0].score === ranked[1]?.score) return null;
  const { title, scope, source, url, answer, kind } = ranked[0].item;
  return { title, scope, source, url, answer, kind, reviewed };
}
