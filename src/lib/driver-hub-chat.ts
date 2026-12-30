import { memberMode } from "./driver-members";
import { driverHubReleaseState } from "./driver-hub-release";

const named = /driver\s*hub|드라이버\s*허브|큐에이전트\s*드라이버|qagent\s*driver|대리기사|콜마너/i;
const related = /무료|오프라인|날짜|기한|만료|유료|입금|신청|언제|기간|이용권|승인|기기|권한|마커|카카오|티맵|접근성|수락|설치|업데이트|버전|심사|요금|결제|참여|회원|제휴|광고|변경|문의|환불|삭제|오류|콜\s*판정|\b45[0-9]\b/;

export function driverHubAnswer(service: string, question: string, previous = "") {
  if (service !== "driver" && !(service === "company" &&
      (named.test(question) || (named.test(previous) && related.test(question) && !/machinecare|머신케어|PC|자동화/i.test(question))))) return null;

  const r = driverHubReleaseState();
  const lines = [
    `Driver Hub의 현재 Google Play 공개 버전은 ${r.publicVersion}입니다.` +
      (r.pending ? ` ${r.submittedVersion}은 심사 중이며 현재 공개 버전에는 포함되지 않습니다.` : ""),
    `${r.freeHeadline} 별도 신청이나 입금 없이 이용합니다. ${r.freeNotice} 각 플랫폼 이용료는 별도입니다.`,
  ];
  if (memberMode() !== "off") {
    if (!r.pending && /버전|450|업데이트|변경/.test(question)) lines.push(r.rolloutNotice,"변경사항 https://www.qagentlabs.com/driver-hub#updates");
    lines.push(r.supportedApps.join("·") + "의 콜 정보를 분석해 조건에 맞는 콜을 표시합니다.",
      "Google Play에서 회원가입 없이 앱을 설치할 수 있습니다. " + r.playUrl,
      "설치 안내문·상세 사용법·대리기사 정보는 승인된 웹 회원용입니다. https://www.qagentlabs.com/driver-hub/account",
      "개인정보·삭제 요청 https://www.qagentlabs.com/privacy",
      "기존 결제·환불 https://www.qagentlabs.com/refund",
      "이용권·탈퇴 문의 " + r.supportEmail);
    return lines.join("\n\n");
  }
  if (r.pending && (question.includes(String(r.submittedVersion)) || /심사|미리보기|다음 버전/.test(question))) {
    lines.push(r.reviewNotice, r.pendingNotes.join("\n"));
    if (r.submittedVersion === 450) lines.push(r.returnNotice450, r.previewSafety450);
    lines.push("공개 전 변경사항 https://www.qagentlabs.com/driver-hub#preview");
  } else if (/수락|마커|기능|판정|변경|업데이트/.test(question)) {
    lines.push(r.currentNotes.join(" "), r.useNotice, "배정이나 수입을 보장하지 않습니다.");
  }
  if (/설치|업데이트|권한|플랫폼|사용법/.test(question)) {
    lines.push(`Google Play에서 설치한 뒤 접근성 및 다른 앱 위에 표시 권한을 확인하세요. 설정에서 ${r.supportedApps.join("·")}를 선택합니다. ${r.playUrl}`);
  }
  if (/광고|제휴/.test(question)) lines.push(`광고·제휴 문의는 ${r.supportEmail}로 보내 주세요.`);
  if (/참여|회원|가입|신청|모집/.test(question)) lines.push(r.participationNotice);
  if (/기한|기간|날짜|만료|오프라인|새로고침/.test(question)) lines.push(r.renewalNotice, "오프라인에서 승인 기한이 지나면 이용이 제한될 수 있습니다.");
  if (/유료|환불|기존 이용권/.test(question)) lines.push("기존 유료 이용권의 계약 기간과 환불 기준은 유지됩니다.");
  if (/승인|기기|만료|오프라인|이용권|입금|오류|환불|삭제|문의/.test(question)) {
    lines.push(r.refreshNotice, `기존 이용권·환불·삭제 문의는 ${r.supportEmail}로 보내 주세요. 상담창이나 공개 댓글에 개인정보나 기기 승인 코드를 입력하지 마세요.`);
  }
  lines.push("설치·사용법과 공지 https://www.qagentlabs.com/driver-hub");
  return lines.join("\n\n");
}
