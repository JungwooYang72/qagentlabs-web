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
      {id === "installation" && <a href={release.playUrl} className="inline-block mt-5 rounded-xl bg-blue-600 px-5 py-3 text-white font-semibold">Google Play 설치·업데이트 · 공개 버전 {release.publicVersion}</a>}
    </section>)}</div>;
}
