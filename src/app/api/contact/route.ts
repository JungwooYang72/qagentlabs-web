import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    // Older cached pages can still post the retired Driver Hub application.
    if (body?.source === "driver-hub" || body?.inquiryType === "beta-apply") {
      return NextResponse.json(
        { error: "Driver Hub 베타 접수가 종료되었습니다. 무료 이용에 신청이나 입금은 필요 없습니다. https://www.qagentlabs.com/driver-hub#support" },
        { status: 410 }
      );
    }
    const { firstName, lastName, email, phone, subject, message } = body;
    if (!firstName || !email || !phone || !message) {
      return NextResponse.json(
        { error: '이름, 이메일, 연락처, 문의 내용을 모두 입력해주세요.' },
        { status: 400 }
      );
    }

    const pathText = '일반 홈페이지 문의';
    const noteText = '일반 문의 접수';

    // =========================================================================
    // [2] Google Form 연동 로직 (1:1 매핑으로 전면 개편)
    // =========================================================================
    let googleFormSuccess = false;
    let googleFormAttempted = false;
    let gfStatus = 0;
    let gfStatusText = '';
    let gfBodyText = '';

    // Vercel 환경변수 등록오류를 무시하고 실제 상용 구글폼 주소로 전송을 고정하기 위해 강제 오버라이드
    const GOOGLE_FORM_ACTION_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSdZasw3ehI5aLMPiT_VWRQ2TVDa75A4z452pABClbyZIGO1aw/formResponse';

    if (GOOGLE_FORM_ACTION_URL) {
      googleFormAttempted = true;
      try {
        const formData = new URLSearchParams();

        formData.append("entry.1996914439", `${firstName} ${lastName || ''}`.trim());
        formData.append("entry.1851805290", email);
        formData.append("entry.970744273", noteText);
        formData.append("entry.1081258101", phone);
        formData.append("entry.935415787", `[제목: ${subject || '미입력'}]\n${message}`);
        formData.append("entry.153407753", "기타");
        formData.append("entry.153407753.other_option_response", pathText);

        // 구글 폼 정상 제출에 필요한 필수 부가 파라미터 추가
        formData.append("fvv", "1");
        formData.append("pageHistory", "0");
        formData.append("submit", "제출");

        const gfResponse = await fetch(GOOGLE_FORM_ACTION_URL, {
          method: "POST",
          body: formData,
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        });

        gfStatus = gfResponse.status;
        gfStatusText = gfResponse.statusText;
        gfBodyText = await gfResponse.text();
      } catch {
        console.error("[CONTACT_FORM] Google Form submit failed");
      }
    } else {
      console.log("[CONTACT_FORM] GOOGLE_FORM_ACTION_URL is not set, skipping Google Form integration.");
    }
    // =========================================================================

    console.log("[CONTACT_FORM] Process complete. googleFormSuccess:", googleFormSuccess);

    // 구글 폼 연동이 시도된 경우 strict 검증 수행
    if (googleFormAttempted) {
      const successKeywords = [
        "제출되었습니다",
        "응답이 기록되었습니다",
        "기록되었습니다",
        "Your response has been recorded",
        "has been recorded"
      ];
      
      const isRecorded = successKeywords.some(keyword => gfBodyText.includes(keyword));
      
      const isOk = gfStatus >= 200 && gfStatus < 300;
      
      if (isOk && isRecorded) {
        googleFormSuccess = true;
        console.log("[CONTACT_FORM] Google Form submission verified successfully (recorded).");
      } else {
        googleFormSuccess = false;
        console.error(`[CONTACT_FORM] Google Form submit verification failed`);
        console.error(`- Response Status: ${gfStatus} ${gfStatusText}`);
        console.error(`- Success keywords match: ${isRecorded}`);

        
        const errorDetail = `구글 응답 코드: ${gfStatus || '없음'} (${gfStatusText || '없음'}), 본문 내 성공 문구 미검출`;
        return NextResponse.json(
          { error: `신청서 데이터 구글 시트 적재에 실패했습니다. (상세: ${errorDetail})` },
          { status: 500 }
        );
      }
    }

    if (googleFormSuccess) {
      return NextResponse.json({ success: true });
    } else {
      const detailError = `구글폼 전송 실패(${googleFormAttempted ? '실패' : '연동 주소 없음'})`;
      return NextResponse.json(
        { error: `신청 처리에 실패했습니다. (${detailError})` },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('API Contact Error:', error);
    return NextResponse.json(
      { error: '서버 에러가 발생했습니다. 잠시 후 다시 시도해주세요.' },
      { status: 500 }
    );
  }
}
