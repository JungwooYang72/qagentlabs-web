/** @param {typeof import("../content/driver-hub.json")} data */
export function releaseState(data) {
  const { publicVersion, submittedVersion, releaseNotes } = data;
  /** @param {number} version */
  function notesFor(version) {
    const notes = Object.entries(releaseNotes).find(([key]) => key === String(version))?.[1];
    if (!Number.isSafeInteger(version) || version < 1 || !Array.isArray(notes) ||
        !notes.length || notes.some(note => typeof note !== "string" || !note.trim())) {
      throw new Error("버전 번호와 해당 변경 내역을 확인해 주세요.");
    }
    return notes;
  }
  if (submittedVersion < publicVersion) throw new Error("제출 버전이 공개 버전보다 낮습니다.");
  const pending = submittedVersion > publicVersion;
  return {
    ...data,
    currentNotes: notesFor(publicVersion),
    pending,
    pendingNotes: pending ? notesFor(submittedVersion) : [],
    reviewNotice: pending ? `버전 ${submittedVersion}은 Google Play에 제출되어 심사 중입니다. 지금 설치할 수 있는 버전은 ${publicVersion}입니다. 아래 변경사항은 ${submittedVersion} 공개 후에 이용할 수 있습니다.` : "",
    useNotice: publicVersion >= 450 ? data.oneTapNotice : data.supportedVersionNotice,
    previous: Object.keys(releaseNotes).map(Number)
      .filter(version => version < publicVersion)
      .sort((a, b) => b - a)
      .map(version => ({ version, notes: notesFor(version) })),
  };
}
