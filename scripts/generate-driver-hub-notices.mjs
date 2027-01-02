import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { releaseState } from '../src/lib/driver-hub-state.mjs';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(root, 'src/content/driver-hub.json');

export function renderDriverHubNotices(data) {
  const { publicVersion, submittedVersion, currentNotes, pending, pendingNotes, reviewNotice } = releaseState(data);
  const bullet = notes => notes.map(note => `- ${note}`).join('\n');
  const site = [
    '# Driver Hub 최신 운영 공지',
    '',
    `현재 Google Play 공개 버전: ${publicVersion}`,
    data.freeHeadline,
    data.freeNotice,
    data.renewalNotice,
    '설치·무료 이용에 별도 가입·신청서·입금은 필요하지 않습니다. 각 플랫폼 자체 이용료는 별도입니다.',
    '',
    `## 현재 공개 버전 ${publicVersion} 변경사항`,
    bullet(currentNotes),
    ...(publicVersion === 450 ? ['', data.oneTapNotice, data.returnNotice450, data.downloadNotice450, data.rolloutNotice] : []),
    ...(pending ? ['', `## ${submittedVersion} 심사 중 · 공개 전`, reviewNotice, bullet(pendingNotes)] : []),
    ...(pending && submittedVersion === 450 ? [data.returnNotice450, data.previewSafety450, data.downloadNotice450] : []),
    '',
    `설치·업데이트: ${data.playUrl}`,
    '상세 안내: https://www.qagentlabs.com/driver-hub',
  ].join('\n');
  const cafe = [
    `Driver Hub 배포 안내 · 현재 Google Play 공개 버전은 ${publicVersion}입니다.`,
    'https://www.qagentlabs.com/driver-hub',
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
