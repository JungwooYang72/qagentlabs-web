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
    `무료 이용 종료: ${data.freeEndKst} (한국시간). 자동 결제되지 않습니다.`,
    '설치·무료 이용에 별도 가입·신청서·입금은 필요하지 않습니다. 각 플랫폼 자체 이용료는 별도입니다.',
    '',
    `## 현재 공개 버전 ${publicVersion} 변경사항`,
    bullet(currentNotes),
    ...(publicVersion === 450 ? ['', data.oneTapNotice, data.downloadNotice450] : []),
    ...(pending ? ['', `## ${submittedVersion} 심사 중 · 공개 전`, reviewNotice, bullet(pendingNotes)] : []),
    ...(pending && submittedVersion === 450 ? [data.oneTapNotice, data.downloadNotice450] : []),
    '',
    `설치·업데이트: ${data.playUrl}`,
    '상세 안내: https://www.qagentlabs.com/driver-hub',
  ].join('\n');
  const cafe = [
    'Driver Hub 설치와 무료 이용 안내',
    '',
    `기사님, ${data.supportedApps.join('·')}를 지원하는 Driver Hub를 ${data.freeEndKst}(한국시간)까지 무료로 이용하세요.`,
    '신규·기존 기사님 모두 별도 가입·신청·입금이 필요 없고 자동 결제되지 않습니다. 각 플랫폼 이용료는 별도입니다.',
    '',
    `현재 Google Play 공개 버전은 ${publicVersion}입니다.`,
    ...(pending ? [`버전 ${submittedVersion}은 심사 중입니다.`] : []),
    '설치 후 앱 첫 화면에서 ‘승인 상태 새로고침’을 누르고 운행 전에 권한과 이용 기간을 확인해 주세요.',
    data.participationNotice,
    '',
    '설치·업데이트, 사용법과 문의는 공식 사이트에서 확인하세요.',
    'https://www.qagentlabs.com/driver-hub',
    '개인정보와 기기 승인 코드는 댓글에 남기지 마세요.',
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
