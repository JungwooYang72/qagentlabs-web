import { driverHubReleaseState } from "./driver-hub-release";

const named = /driver\s*hub|드라이버\s*허브|큐에이전트\s*드라이버|qagent\s*driver|대리기사|콜마너/i;
const related = /무료|오프라인|날짜|기한|만료|유료|입금|신청|언제|기간|이용권|승인|기기|권한|마커|카카오|티맵|접근성|수락|설치|업데이트|버전|심사|요금|결제|참여|회원|제휴|광고|변경|문의|환불|삭제|오류|콜\s*판정|\b45[0-9]\b/;

export function driverHubAnswer(service: string, question: string, previous = "") {
  if (service !== "driver" && !(service === "company" &&
      (named.test(question) || (named.test(previous) && related.test(question) && !/machinecare|머신케어|PC|자동화/i.test(question))))) return null;

  const r = driverHubReleaseState();
  const lines = [
    `Driver Hub의 현재 Google Play 공개 버전은 ${r.publicVersion}입니다.`,
    `${r.freeHeadline} 별도 신청이나 입금 없이 이용합니다. ${r.freeNotice} 각 플랫폼 이용료는 별도입니다.`,
    r.supportedApps.join("·") + "의 콜 정보를 분석해 조건에 맞는 콜을 표시합니다.",
    "웹 회원가입 없이 Google Play에서 앱을 설치하고 이용할 수 있습니다. " + r.playUrl,
    "상세 사용법·운영 공지·버전 이력·FAQ·기사 실무정보·전용 챗봇은 웹 회원용입니다. https://www.qagentlabs.com/driver-hub/account",
    "개인정보·삭제 요청 https://www.qagentlabs.com/privacy",
    "기존 결제·환불 https://www.qagentlabs.com/refund",
    "이용권·탈퇴 문의 " + r.supportEmail,
  ];
  return lines.join("\n\n");
}
