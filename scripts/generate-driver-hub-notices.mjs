import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(root, 'src/content/driver-hub.json');

export function renderDriverHubNotices(data) {
  const { publicVersion, submittedVersion, releaseNotes } = data;
  if (!Number.isInteger(publicVersion) || !Number.isInteger(submittedVersion) ||
      publicVersion > submittedVersion || !releaseNotes[String(publicVersion)] ||
      !releaseNotes[String(submittedVersion)]) {
    throw new Error('공개·심사 버전과 해당 변경 내역을 확인해 주세요.');
  }
  const pending = submittedVersion > publicVersion;
  const currentNotes = releaseNotes[String(publicVersion)];
  const bullet = notes => notes.map(note => `- ${note}`).join('\n');
  const site = [
    '# Driver Hub 최신 운영 공지',
    '',
    `현재 Google Play 공개 버전: ${publicVersion}`,
    data.freeHeadline,
    `무료 이용 종료: ${data.freeEndKst} (한국시간). 자동 결제되지 않습니다.`,
    '설치·무료 이용에 별도 가입·신청서·입금은 필요하지 않습니다. 각 플랫폼 자체 이용료는 별도입니다.',
    '',
    `## 현재 공개 버전 ${publicVersion} 변경사항`,
    bullet(currentNotes),
    ...(pending ? ['', `## ${submittedVersion} 심사 중 · 공개 전`, data.reviewNotice, bullet(releaseNotes[String(submittedVersion)]), data.downloadNotice450] : publicVersion >= 450 ? ['', data.downloadNotice450] : []),
    '',
    `설치·업데이트: ${data.playUrl}`,
    '상세 안내: https://www.qagentlabs.com/driver-hub',
  ].join('\n');
  const cafe = [
    '# Driver Hub 설치와 최신 이용 안내',
    '',
    'Driver Hub의 최신 설치·업데이트 방법, 공개 버전, 이용 기간과 사용법은 공식 사이트에서 확인해 주세요.',
    'https://www.qagentlabs.com/driver-hub',
    '',
    `현재 Google Play 공개 버전은 ${publicVersion}입니다.`,
    `무료 이용은 ${data.freeEndKst}(한국시간)까지이며 자동 결제되지 않습니다. 설치·무료 이용에 별도 신청이나 입금은 필요하지 않습니다. 운행 전에 앱의 권한과 이용권 상태를 확인해 주세요.`,
    ...(pending ? [`${submittedVersion}은 심사 중이며 공개 버전의 기능이 아닙니다. 공개 여부는 공식 사이트에서 확인해 주세요.`] : []),
    'QAgent Driver 참여 신청은 설치와 별개이며 현재 접수 절차를 준비 중입니다.',
  ].join('\n');
  return { site, cafe };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const data = JSON.parse(await readFile(source, 'utf8'));
  const output = path.join(root, 'artifacts/driver-hub/generated-notices');
  const notices = renderDriverHubNotices(data);
  await mkdir(output, { recursive: true });
  await Promise.all([
    writeFile(path.join(output, 'site-notice.md'), notices.site + '\n'),
    writeFile(path.join(output, 'cafe-manual.md'), notices.cafe + '\n'),
  ]);
  console.log(`공지 초안 생성: ${output}`);
}
