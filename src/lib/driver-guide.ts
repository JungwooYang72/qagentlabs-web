import "server-only";
import { driverHubReleaseState } from "@/lib/driver-hub-release";

const release = driverHubReleaseState();
export const steps = [
  ["설치 또는 업데이트", "Android 휴대폰에서 아래 버튼을 누르고 Google Play의 ‘QAgent Driver Hub’와 개발자 QAgentLabs를 확인하세요. 처음이면 ‘설치’, 기존 사용자라면 ‘업데이트’ 또는 ‘열기’를 누르세요."],
  ["이용권 확인", release.refreshNotice],
  ["접근성 설정", "앱에서 접근성 서비스 사용 안내를 읽고 동의한 뒤 Android 접근성 설정에서 Driver Hub를 켜세요. 지원 앱의 콜 정보를 읽고 기사님이 누른 버튼에 따라 선택과 확인을 진행하는 데 사용합니다."],
  ["다른 앱 위에 표시", "앱으로 돌아와 ‘다른 앱 위에 그리기 허용’을 눌러 Driver Hub의 표시 권한을 확인하세요. 이 권한이 있어야 콜 화면 위에 마커와 큰 버튼이 보입니다. 기기마다 설정 이름은 다를 수 있습니다."],
];


export const usage = [
  [
    "설정 → 플랫폼 선택",
    "카카오·티맵·콜마너 중 운행할 플랫폼을 선택합니다. ‘불빛 표시 설정’에서 크기와 밝기를 조절하고 ‘복귀 지역 설정’에서 원하는 지역을 확인하세요."
  ],
  [
    "요금과 거리 확인",
    "지원 앱에서 콜을 열고 요금, 예상 시간, 분당 수익과 픽업 거리를 살펴보세요. 표시 색상과 등급은 참고용입니다. 도착지가 불완전하면 지역이나 격자를 확정하지 못할 수 있습니다."
  ],
  [
    "콜 선택과 수락",
    release.useNotice + " 실제 배정이나 수입은 보장하지 않습니다."
  ],
  [
    "마커가 보이지 않으면",
    "안전한 곳에 정차한 뒤 승인 상태와 플랫폼 선택, 접근성 서비스, 다른 앱 위에 표시 권한을 확인하세요. ‘사용자 종료 상태’라면 ‘실행 재개’를 누르세요. 조건에 맞지 않는 콜은 표시되지 않을 수 있습니다."
  ]
];
if (release.publicVersion >= 450) usage.push(["집 복귀", release.returnNotice450]);
