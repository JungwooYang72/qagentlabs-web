import "server-only";
import { steps, usage } from "@/lib/driver-guide";
import { driverHubReleaseState } from "@/lib/driver-hub-release";
export default function Guide() {
  const release = driverHubReleaseState();
  const groups = [
    { id: "installation", title: "설치와 권한 설정", items: steps },
    { id: "usage", title: "버전 " + release.publicVersion + " 사용법", items: usage },
  ];
  return <div id="features">{groups.map(({ id, title, items }) =>
    <section key={id} id={id} className="scroll-mt-20 py-8 border-b border-slate-800">
      <h2 className="text-white mb-4 text-2xl font-bold">{title}</h2>
      {id === "installation" && <p className="mb-5">운행 전 네트워크와 저장공간을 확인하세요. {release.publicVersion === 450 && release.downloadNotice450}</p>}
      <ol className="grid md:grid-cols-2 gap-4">{items.map(([label, text], i) =>
        <li key={label} className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
          <h3 className="mb-2 text-white font-bold"><span className="text-blue-300 mr-2">0{i + 1}</span>{label}</h3>
          <p>{text}</p>
        </li>)}</ol>
      {id === "usage" && release.publicVersion === 450 && <div className="mt-6 space-y-3">
        <h3 className="text-xl font-bold text-white">기능별 설정 안내</h3>
        {[
          ["처음 실행할 때", "설정 → 플랫폼 선택에서 사용하는 앱을 하나 이상 선택하세요. 홈에서 ‘엔진 가동 (실행 중)’을 확인한 뒤 데모 모드에서 샘플 콜로 표시를 익힐 수 있습니다."],
          ["지역과 격자 읽기", "지역은 도착지 일대, 격자는 더 좁은 범위의 평가입니다. ‘도착지 확인 필요’가 보이면 원래 플랫폼 화면에서 주소를 확인하세요."],
          ["집 복귀와 스마트 퇴근 모드", "특정 동네의 등급 제한을 풀려면 ‘집 복귀’에 동네를 등록하고 돌아갈 때만 켜세요. 구·군 단위로 복귀 방향을 우대하려면 ‘복귀 지역 설정’에서 지역을 선택한 뒤 스마트 퇴근 모드를 켜세요."],
          ["수락 전 확인", "안전한 장소에 정차한 뒤 출발지와 도착지, 요금을 확인하세요. 목록이 바뀌면 같은 자리에 다른 콜이 올 수 있습니다. 직접 단계마다 확인하려면 ‘한 번 눌러 같은 콜 수락’을 꺼 두세요. 배정 결과는 원래 플랫폼 앱에서 확인하세요."],
        ].map(([label, body]) => <details key={label} className="rounded-xl border border-slate-800 p-4">
          <summary className="cursor-pointer font-semibold text-blue-200">{label}</summary>
          <p className="mt-2">{body}</p>
        </details>)}
      </div>}
      {id === "installation" && <a href={release.playUrl} className="inline-block mt-5 rounded-xl bg-blue-600 px-5 py-3 text-white font-semibold">Google Play 설치·업데이트 · 공개 버전 {release.publicVersion}</a>}
    </section>)}</div>;
}
