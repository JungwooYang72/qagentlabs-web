import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import { renderDriverHubNotices } from '../scripts/generate-driver-hub-notices.mjs';

const data = JSON.parse(await readFile(new URL('../src/content/driver-hub.json', import.meta.url), 'utf8'));

test('심사 중 기능은 공개 버전과 카페 수동 공지에서 분리한다', () => {
  const notices = renderDriverHubNotices(data);
  assert.match(notices.site, /450 심사 중 · 공개 전/);
  assert.match(notices.site, /한 번 눌러 같은 콜의 확인과 수락/);
  assert.match(notices.cafe, /현재 Google Play 공개 버전은 449/);
  assert.doesNotMatch(notices.cafe, /한 번 눌러 같은 콜의 확인과 수락/);
  assert.match(notices.cafe, /참여 신청은 설치와 별개/);
});

test('공개 확인 후 publicVersion 한 곳만 올리면 심사 문구가 사라진다', () => {
  const notices = renderDriverHubNotices({ ...data, publicVersion: 450 });
  assert.match(notices.site, /현재 Google Play 공개 버전: 450/);
  assert.doesNotMatch(notices.site, /심사 중/);
  assert.match(notices.cafe, /현재 Google Play 공개 버전은 450/);
  assert.doesNotMatch(notices.cafe, /심사 중/);
});

test('변경 내역이 없는 버전은 배포용 공지를 생성하지 않는다', () => {
  assert.throws(() => renderDriverHubNotices({ ...data, publicVersion: 451, submittedVersion: 451 }));
});
