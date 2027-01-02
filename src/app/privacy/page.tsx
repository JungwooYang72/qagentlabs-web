import { memberMode } from "@/lib/driver-members";
export const dynamic = "force-dynamic";
import { driverHubReleaseState } from "@/lib/driver-hub-release";
import type { Metadata } from "next";
import Link from "next/link";
import { COMPANY, POLICY_EFFECTIVE_DATE } from "@/lib/company";

export const metadata: Metadata = {
  title: "개인정보 처리방침",
  description: "웹사이트 상담·MachineCare 문의 및 Driver Hub 개인정보 처리 안내",
  alternates: { canonical: "https://www.qagentlabs.com/privacy" },
};

export default function PrivacyPage() {
  const driver = driverHubReleaseState();
  return (
    <div className="w-full bg-background">
      <article className="mx-auto w-full max-w-[800px] px-5 py-12 text-foreground md:px-8 md:py-16">
        <h1 className="mb-8 text-3xl font-bold tracking-tight md:text-4xl">
          개인정보 처리방침
        </h1>

        <p className="mb-6 text-sm text-muted-foreground">웹사이트 안내 개정일: {POLICY_EFFECTIVE_DATE} · Driver Hub 신청 안내 개정일: 2026-12-29</p>
        <p className="mb-6 leading-8 text-muted-foreground">{COMPANY.legalName}(대표 {COMPANY.representative}, 이하 &quot;운영자&quot;)는 QAgentLabs 웹사이트 상담, MachineCare 온라인 문의와 Driver Hub 이용 과정에서 처리하는 개인정보의 항목·목적·보유기간 및 권리행사 방법을 안내합니다. 웹사이트 문의와 앱 내부 처리는 아래 각 항목의 범위를 구분해 확인해 주세요.</p>
        <nav aria-label="약관 및 정책" className="mb-8 flex flex-wrap gap-x-6 gap-y-3 text-sm underline underline-offset-4"><Link href="/terms">이용약관</Link><Link href="/privacy">개인정보처리방침</Link><Link href="/refund">취소·환불정책</Link></nav>

        <Section title="웹사이트 개인정보 처리 요약">
          <ul>
            <li>MachineCare 고객 문의: 이름·연락처·지역·연락 가능한 시간·증상 요약을 접수 확인·담당자 배정·상담 연락에 사용하며, 온라인 접수 기록은 접수일로부터 90일 후 자동 삭제합니다.</li>
            <li>MachineCare 제휴 문의: 업체명·담당자·연락처·소재지·협력 분야·공급 및 수리 범위·배송 및 입고 가능 여부를 제휴 상담에 사용하며, 온라인 기록은 접수일로부터 90일 후 자동 삭제합니다.</li>
            <li>웹 챗봇은 Driver Hub 질문을 회사 서버에서 처리합니다. 회사 업무 자동화나 MachineCare 상담에는 서버에서 선택한 공개 주제와 안내 자료를 DeepSeek API에 전달할 수 있습니다. 연락처·고객 문서·비밀번호·복구 키를 입력하지 마세요.</li>
            <li>일반 홈페이지 문의와 과거 Driver Hub 베타·유료 이용 신청 및 오류 문의: 제출 당시 양식에 표시한 항목을 접수 확인·이용권 관리·문의 응대에 사용합니다. {driver.freeHeadline} {driver.freeNotice} 무료 이용에는 별도 신청이 필요하지 않으며, QAgent Driver 참여 신청도 이 사이트에서 아직 받지 않습니다. 기존 Google Forms/Sheets 처리 경로는 아래에서 구분해 안내합니다.</li>
            <li>개인정보 열람·정정·삭제·처리정지 요청: <a href={"mailto:" + COMPANY.email} className="underline">{COMPANY.email}</a> 또는 고객센터 <a href={COMPANY.phoneHref} className="underline">{COMPANY.phone}</a>. 본인 확인 후 관계 법령에 따라 처리합니다.</li>
          </ul>
          <p>이 방침 링크가 있다는 사실만으로 결제정보를 수집하거나 카드결제가 개통되는 것은 아닙니다. 온라인 결제 서비스가 추가되면 실제 처리 항목·수탁자·보유기간 등을 안내하고 필요한 절차를 거친 뒤 적용합니다.</p>
        </Section>

        <Section title="웹사이트 상담·MachineCare 온라인 문의 (2026-10-12 추가)">
          <p>웹 챗봇은 사용자가 입력한 질문 원문과 이전 대화, 회원정보를 외부 AI에 전달하지 않습니다. 대화는 브라우저 메모리에 유지되며 다른 서비스 상담으로 전환하면 이전 대화를 전달하지 않습니다. 비밀번호나 개인 문서는 입력하지 마세요.</p>
          <p>MachineCare 콜백은 접수 보관과 본부 조회·알림 경로가 확인된 환경에서만 제공합니다. 이름·연락처·지역·연락 가능한 시간·증상 요약을 접수 확인, 담당자 수동 배정과 상담 연락에 사용하며, 사용자가 수집 안내에 동의하고 최종 제출한 경우에만 저장합니다. 접수 데이터는 Vercel 서버를 거쳐 별도 MachineCare 저장 영역(Upstash Redis)에 접수일로부터 90일간 보관한 뒤 자동 삭제합니다. 본부 알림은 Resend로 접수번호와 비공개 조회 경로만 보내며 고객 정보를 메일에 첨부하지 않습니다. 반복 요청 제한을 위해 원문 IP 대신 비밀값으로 해시한 식별자를 1시간 보관합니다. 동의를 거부하면 콜백 접수를 이용할 수 없으며 이메일 문의는 계속 이용할 수 있습니다. 접수가 불가능한 상태에서는 웹 제출을 받지 않습니다. 사용자가 검토한 상담 메모는 문의 안내로 이동하는 동안 브라우저 세션 저장소를 사용하고 양식에 불러온 뒤 삭제합니다. 이메일 작성 버튼은 메모를 사용자의 메일 앱에 전달하며, 사용자가 직접 메일을 보내야 회사에 전달됩니다. 전체 대화와 연락처를 자동 전송하지 않습니다. 이메일 상담 내용은 문의 응대에 사용합니다.</p>
          <p>MachineCare 협력업체 문의는 고객 증상 상담과 구분합니다. 업체명·담당자·연락처·소재지·협력 분야·공급 품목 또는 수리·복구 범위·배송 및 입고 가능 여부를 본부 접수 확인과 협력 상담에 사용합니다. 사용자가 수집 안내에 동의하고 최종 제출한 경우에만 Vercel 서버를 거쳐 별도 MachineCare 저장 영역(Upstash Redis)에 저장하며 접수일로부터 90일 후 자동 삭제합니다. 본부 알림은 Resend로 문의 유형·접수번호·비공개 조회 경로를 보내고 입력한 연락처와 상세 내용은 첨부하지 않습니다. 본부 확인 기록도 같은 기간 보관합니다. 온라인 접수가 불가능할 때 이메일 작성 버튼은 검토한 내용을 사용자의 메일 앱에 전달하며, 사용자가 직접 전송해야 회사에 전달됩니다.</p>
          <p>개인정보 처리·삭제 관련 요청은 harrison.park@qagentlabs.com으로 문의해 주세요. 아래 Driver Hub 안내는 앱 이용과 과거에 제공된 신청·문의 경로를 구분합니다.</p>
        </Section>

        <Section title="1. 서비스의 성격">
          <p>
            Driver Hub는 대리운전 기사님이 콜을 빠르게 판단하도록 돕는 <strong>보조 도구</strong>입니다.
          </p>
          <ul>
            <li>
              카카오T·티맵 등 대리운전 앱의 <strong>콜 화면에 표시되는 정보</strong>(예상 요금, 운행 시간, 목적지 등)를 <strong>접근성 기능을 통해 기기 안에서 분석</strong>하여, 기사님이 콜의 수익성·거리를 빠르게 판단하실 수 있도록 <strong>색상·알림으로 요약해 보여드립니다.</strong>
            </li>
            <li>
              서비스는 콜 정보를 요약·표시합니다. 공개 버전 {driver.publicVersion}의 동작은 다음과 같습니다. {driver.useNotice} 운행 판단은 기사님이 직접 합니다.
            </li>
            <li>
              콜 화면에서 분석한 정보는 <strong>기기 안에서만 처리되며, 외부(서버)로 전송되지 않습니다.</strong>
            </li>
          </ul>
        </Section>

        <Section title="2. 수집·처리하는 정보">
          <p>서비스는 최소한의 정보만 처리합니다.</p>

          <Subsection title="가) 콜 화면 분석과 기기 내 기록">
            <ul>
              <li>접근성 기능으로 인식한 콜 화면의 표시 정보(예상 요금·운행 시간·목적지 등)</li>
              <li>
                앱은 <strong>기기 안에서 실시간으로 콜 정보를 분석</strong>합니다. 서비스 연결이나 동작 상태 등 진단 기록은 기기에 남을 수 있습니다. 콜 화면 내용은 이용권 확인 서버로 보내지 않습니다.
              </li>
            </ul>
          </Subsection>
          <p>버전 450{driver.publicVersion < 450 ? " (심사 중)" : ""}부터는 콜 통계를 위해 플랫폼, 관측 시각, 출발·도착 지역 코드, 요금, 픽업 거리, 운행 시간과 판정 결과 등을 앱 전용 저장공간에 기록합니다. 이 통계는 기기 안에서 처리되며 회원 모집이나 광고에 사용하지 않습니다.</p>
          <Subsection title="나) 위치정보 (전략보고서 기능 사용 시)">
            <ul>
              <li>전략보고서 기능을 사용할 때, 기기의 위치 정보를 읽습니다.</li>
              <li>
                읽은 위치는 기기 안에서만 사용되며(주변 지역 추천, 콜 가능성 점수 계산), 서버로 전송하거나 저장하지 않습니다.
              </li>
              <li>
                위치 권한을 허용하지 않아도 콜 판정 기능은 정상적으로 작동합니다. 이 경우 전략보고서는 시간 기준으로만 제공됩니다.
              </li>
            </ul>
          </Subsection>

          <Subsection title="다) 앱 사용 시 (서버와 주고받는 정보)">
            <ul>
              <li>
                <strong>기기 승인 코드</strong>(설치 식별자) — 전화번호·IMEI·Android ID는 아닙니다. 단독으로는 이용자 이름을 담지 않지만 과거 신청 정보와 함께 제출된 경우 해당 신청·기기를 구분하는 데 사용될 수 있습니다.
              </li>
              <li>
                이 코드를 통해 <strong>사용 권한(승인) 상태·만료일 등 운영 관리 정보</strong>를 서버와 확인합니다. {driver.renewalNotice}
              </li>
              <li>
                이용권 확인 요청에는 설치 식별자가 포함됩니다. 버전 450{driver.publicVersion < 450 ? ' (심사 중)' : ''}부터는 앱 버전도 함께 보냅니다. 콜 내용·위치·손님 정보는 전송하지 않습니다.
              </li>
            </ul>
          </Subsection>

          {memberMode() !== "off" && <div id="driver-web" className="scroll-mt-20">
            <Subsection title="Driver Hub 웹 회원 인증">
              <p>가입과 로그인에 필요한 이메일 주소를 인증번호 발송에 사용합니다. 앱 기기 승인, 과거 신청서, 카페 가입이나 기사 모집 기록은 웹 회원 자격으로 전환하지 않습니다.</p>
              <p>인증 메일은 Resend를 통해 발송합니다. Neon PostgreSQL 회원 저장소에는 이메일 원문 대신 변환된 식별값, 인증·동의·가입 및 자격 상태를 저장합니다. 인증번호는 10분, 주소별 요청 제한은 1시간, 전체 발송 제한은 최대 24시간, 로그인은 최대 8시간 유효합니다. 만료된 임시 기록은 다음 인증번호 요청 시 정리합니다.</p>
              <p>회원 챗봇은 입력된 질문을 사이트 서버에서 기관·플랫폼 안내, Driver Hub 사용법 및 계산 예시와 대조합니다. 질문 원문·이전 대화·회원 정보는 외부 AI에 전달하지 않습니다. 상황별 안내나 후속 질문에는 서버가 선택한 안내 내용과 편집에 필요한 항목명·적용 범위·안내 유형·도입문 후보만 DeepSeek에 보내 설명 순서를 정리할 수 있습니다. 질문을 회원 DB에 저장하지 않습니다. 중복 및 한도 확인을 위해 일별 변환 식별값과 자료 조합의 변환값을 한국 시간 당일만 사용하고 다음 예약 시 만료된 식별값을 제거합니다. 자정에 처리 중인 요청은 정산을 위해 식별값을 제거한 임시 티켓을 예약 후 최대 24시간 동안 사용합니다. 이용량과 비용은 개인을 식별할 수 없는 일별 집계로 관리합니다. 이름, 전화번호, 상세 주소 또는 차량번호를 입력하지 마세요.</p>
              <p>회원 기록은 탈퇴 시까지 이용합니다. 계정 관리에서 가입 이메일을 다시 인증해 탈퇴할 수 있습니다. 탈퇴 및 삭제 지원은 이메일로 요청하세요. 탈퇴 시 접근을 중단하며 필요한 보관 근거가 없는 정보는 삭제합니다. 수집에 동의하지 않으면 웹 회원 가입이 제한되며 Google Play 설치와 앱 이용에는 영향이 없습니다.</p>
            </Subsection>
          </div>}

          <Subsection title="라) 과거 베타 신청 시 (이용자가 직접 입력)">
            <p>아래 항목은 과거 베타 신청 양식의 안내입니다. 현재 Driver Hub 무료 이용 또는 QAgent Driver 참여를 위해 이 신청을 요구하지 않습니다.</p>
            <ul>
              <li>(필수) 네이버 카페 닉네임</li>
              <li>(필수) 연락 수단(카카오톡 ID 또는 이메일 중 택1)</li>
              <li>(필수) 주 활동 지역, 사용 플랫폼, 사용 기기, Android 버전, 대리기사 경력</li>
              <li>(선택) 전화번호 — 강제하지 않으며, 명시적 동의 시에만 수집</li>
            </ul>
          </Subsection>

          <Subsection title="마) 과거 별도 유료 이용 신청 시 (이용자가 직접 입력)">
            <p>이전에 제공된 별도 Google 신청 양식은 현재 무료 이용 절차가 아닙니다. 해당 양식에는 이름·휴대폰 번호·기기 승인 코드·선택한 앱·동의 여부와 신청 시각을 수집한다고 안내되어 있습니다. 과거 신청 및 결제·환불 문의는 기존 고객센터에서 계속 처리합니다.</p>
          </Subsection>

          <Subsection title="바) 오류 제보 시 (이용자가 직접 제출)">
            <ul>
              <li>플랫폼·화면 유형·기기명·Android 버전·앱 버전·증상 등</li>
              <li>
                손님 정보·상세 목적지 등 민감 항목은 <strong>가린 뒤</strong> 제출하도록 안내합니다.
              </li>
            </ul>
          </Subsection>

          <Subsection title="사) 수집하지 않는 정보">
            <ul>
              <li>주민등록번호 등 고유식별정보, 위치정보의 서버 전송, 통신사·금융 정보, 콜 화면 정보의 외부 전송, 기타 민감정보</li>
            </ul>
          </Subsection>
        </Section>

        <Section title="3. 수집·이용 목적">
          <ul>
            <li>서비스 사용 권한(승인)의 확인·연장·차단 등 운영 관리</li>
            <li>과거 베타·유료 신청자 확인과 기존 이용권 관리, 설치·권한 설정 지원, 오류 대응</li>
            <li>서비스 품질 개선 및 운영 공지</li>
          </ul>
          <p>Driver Hub 무료 이용을 위한 신규 신청자 명단은 만들지 않습니다. 별도 QAgent Driver 참여 신청은 현재 접수하지 않으며, 향후 접수할 경우 항목·목적·보유기간과 동의 절차를 먼저 안내합니다.</p>
        </Section>

        <Section title="4. 처리 위탁 및 저장 위치">
          <p>
            운영자는 이용자의 동의 없이 개인정보를 제3자에게 <strong>제공</strong>하지 않습니다. 다만 서비스 운영을 위해 아래와 같이 처리를 <strong>위탁</strong>하거나 데이터를 저장합니다.
          </p>

          <div className="my-5 overflow-x-auto rounded-md border border-border">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="border-b border-border px-4 py-3 font-semibold">수탁자/서비스</th>
                  <th className="border-b border-border px-4 py-3 font-semibold">역할</th>
                  <th className="border-b border-border px-4 py-3 font-semibold">처리·저장 항목</th>
                </tr>
              </thead>
              <tbody>
                {memberMode() !== "off" && <>
                  <tr>
                    <td className="border-b border-border px-4 py-3">Neon PostgreSQL</td>
                    <td className="border-b border-border px-4 py-3">웹 회원 자격 및 로그인 관리 (해외 서버)</td>
                    <td className="border-b border-border px-4 py-3">변환된 회원 식별값, 가입·동의·인증 상태, 세션 및 발송·회원 챗봇 이용 제한 기록</td>
                  </tr>
                  <tr>
                    <td className="border-b border-border px-4 py-3">Resend</td>
                    <td className="border-b border-border px-4 py-3">웹 회원 가입·로그인·탈퇴 인증 메일 발송</td>
                    <td className="border-b border-border px-4 py-3">이메일 주소·인증번호와 발송 내역</td>
                  </tr>
                </>}
                <tr>
                  <td className="border-b border-border px-4 py-3">Vercel / Upstash (Redis)</td>
                  <td className="border-b border-border px-4 py-3">사용 권한(승인) 정보 저장·확인 (해외 서버)</td>
                  <td className="border-b border-border px-4 py-3">기기 승인 코드(설치 식별자), 승인 상태·이용권 등급·만료일, 버전에 따라 앱 버전 확인</td>
                </tr>
                <tr>
                  <td className="border-b border-border px-4 py-3">Google (Forms/Sheets)</td>
                  <td className="border-b border-border px-4 py-3">일반 홈페이지 문의와 과거 베타·유료 신청 양식의 응답 처리·저장</td>
                  <td className="border-b border-border px-4 py-3">각 양식에서 이용자가 제출한 항목. 현재 신규 QAgent Driver 참여 신청은 받지 않음</td>
                </tr>
                <tr>
                  <td className="px-4 py-3">Resend</td>
                  <td className="px-4 py-3">MachineCare 온라인 문의의 본부 알림</td>
                  <td className="px-4 py-3">접수번호·문의 유형·비공개 조회 경로 (연락처·상세 내용 미첨부)</td>
                </tr>
              </tbody>
            </table>
          </div>

          <ul>
            <li>위 서비스는 각사의 개인정보 보호정책에 따라 데이터를 처리하며, 위탁·저장 내용 변경 시 본 방침에 반영합니다.</li>
            <li>카카오톡·네이버카페 이용 시에는 각 플랫폼의 약관·정책이 별도로 적용됩니다.</li>
          </ul>
        </Section>

        <Section title="5. 보유 및 이용 기간">
          <ul>
            <li>기존 Driver Hub 이용권 기록은 이용 관리 종료 또는 삭제 요청 시까지 보유 후 관계 법령에 따라 처리합니다. 과거 유료 신청 양식에는 미입금 신청을 신청일로부터 30일 후 삭제하고, 법정 보존 대상 거래 기록은 해당 기간 동안 별도 보관한다고 안내되어 있습니다.</li>
            <li>과거 베타·유료 신청 응답의 실제 보관 여부와 삭제 상태는 공개 사이트에서 확인할 수 없습니다. 본인 기록의 확인·삭제는 아래 연락처로 요청할 수 있습니다.</li>
            <li>관련 법령상 보존 의무가 있는 경우 해당 기간 동안 보관</li>
            <li>기기 내 상태 진단 파일은 새 파일을 만들 때 7일 또는 총 50MB를 넘은 이전 파일부터 정리합니다. 450{driver.publicVersion < 450 ? " (심사 중)" : ""}의 기기 내 콜 통계는 별도로 관리되며 이 정리 기준이 적용되지 않습니다. 기기 변경이나 앱 데이터 삭제 전 기존 이용권 관련 문의는 <Link className="underline" href="/driver-hub#support">Driver Hub 지원 안내</Link>를 확인해 주세요.</li>
          </ul>
        </Section>

        <Section title="6. 정보주체의 권리">
          <p>
            이용자는 언제든지 본인 개인정보의 열람·정정·삭제·처리정지를 요청할 수 있습니다. 요청은 아래 연락처로 접수합니다.
          </p>
        </Section>

        <Section title="7. 파기 절차 및 방법">
          <p>
            보유기간 경과 또는 목적 달성 시, 전자적 파일은 복구 불가능한 방법으로 삭제하고 출력물은 분쇄합니다.
          </p>
        </Section>

        <Section title="8. 안전성 확보 조치">
          <ul>
            <li>접근 권한 최소화 및 관리자 통제</li>
            <li>전화번호 대신 설치별 식별자로 이용권 확인</li>
            <li>콜 화면 정보의 기기 내 처리(외부 미전송)</li>
            <li>오류 제보 시 민감정보 마스킹 안내</li>
          </ul>
        </Section>

        <Section title="9. 접근성 서비스 이용 고지">
          <p>
            본 서비스는 콜 화면 정보를 인식하고 그 위에 요약 정보를 표시하기 위해 <strong>Android 접근성 서비스</strong>를 사용합니다.
          </p>
          <ul>
            <li>
              접근성 서비스는 <strong>콜 화면의 표시 정보를 기기 내에서 분석</strong>해 색상과 알림으로 요약하고, 기사님이 누른 마커나 버튼에 따라 콜 선택·확인·수락 동작을 전달합니다.
            </li>
            <li>
              접근성 서비스로 인식한 콜 화면 내용은 서버로 전송하지 않습니다. 앱 버전별 동작은 <Link className="underline" href="/driver-hub/members#usage">회원용 사용법</Link>에서 확인할 수 있습니다.
            </li>
            <li>앱 최초 실행 시 접근성 사용 목적을 고지하고, 이용자의 동의 후에만 활성화됩니다.</li>
          </ul>
        </Section>

        <Section title="10. 개인정보 보호책임자">
          <ul>
            <li>책임자: {COMPANY.representative} / 개인정보 보호책임자 (대표 겸임)</li>
            <li>연락처: <a href={"mailto:" + COMPANY.email} className="underline">{COMPANY.email}</a> · <a href={COMPANY.phoneHref} className="underline">{COMPANY.phone}</a></li>
          </ul>
        </Section>

        <Section title="11. 고지 의무">
          <p>본 방침의 변경 시 시행 전 서비스 내 또는 운영 채널을 통해 안내합니다.</p>
          <ul>
            <li>Driver Hub 앱 안내 기준: 2026-07-11 · 버전 1.1</li>
            <li>웹사이트 상담·문의 및 사업자 연락처 안내 개정: {POLICY_EFFECTIVE_DATE}</li>
            <li>Driver Hub의 현재 무료 이용·과거 신청 경로 구분 안내 개정: 2026-12-29</li>
          </ul>
        </Section>
      </article>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-border py-7">
      <h2 className="mb-4 text-xl font-bold tracking-tight md:text-2xl">{title}</h2>
      <div className="space-y-4 text-[15px] leading-8 text-muted-foreground [&_strong]:font-semibold [&_strong]:text-foreground [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}

function Subsection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <h3 className="font-semibold text-foreground">{title}</h3>
      {children}
    </div>
  );
}
