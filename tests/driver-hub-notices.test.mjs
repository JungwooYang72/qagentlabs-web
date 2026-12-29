import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import { renderDriverHubNotices } from '../scripts/generate-driver-hub-notices.mjs';

const source = JSON.parse(await readFile(new URL('../src/content/driver-hub.json', import.meta.url), 'utf8'));

// Deliberate fixtures keep both transitions testable when production changes.
const data = { ...source, publicVersion: 449, submittedVersion: 450 };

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

test('배포 원본의 무료 종료 시각과 운영 이용권 경계를 대조한다', async () => {
  const api = await readFile(new URL('../src/app/api/driver-hub/entitlement/route.ts', import.meta.url), 'utf8');
  const through = api.match(/const FREE_THROUGH_KST = "([^"]+)"/)[1];
  const end = new Date(Date.parse(through) + 1000 + 9 * 3600000);
  assert.equal(end.getUTCHours(), 12);
  assert.equal(end.getUTCMinutes() + end.getUTCSeconds(), 0);
  assert.equal(source.freeEndKst, `${end.getUTCFullYear()}년 ${end.getUTCMonth()+1}월 ${end.getUTCDate()}일 낮 12시`);
  const { cafe } = renderDriverHubNotices(source);
  assert.ok(cafe.includes(source.freeEndKst));
  assert.match(cafe, /각 플랫폼 이용료는 별도/);
  assert.doesNotMatch(cafe, /forms\.gle|docs\.google|계좌번호/);
});

test('비어 있거나 역순인 제출 정보는 공지 생성 전에 거부한다', () => {
  assert.throws(() => renderDriverHubNotices({ ...data, submittedVersion: 448 }));
  assert.throws(() => renderDriverHubNotices({ ...data, releaseNotes: { ...data.releaseNotes, 450: [] } }));
  assert.throws(() => renderDriverHubNotices({ ...data, releaseNotes: { ...data.releaseNotes, 449: [' '] } }));
});

test('다음 심사 버전에 450 용량이나 심사 문구를 잘못 붙이지 않는다', () => {
  const { site } = renderDriverHubNotices({ ...data, publicVersion: 450, submittedVersion: 451,
    releaseNotes: { ...data.releaseNotes, 451: ['테스트용 변경'] } });
  assert.match(site, /451 심사 중 · 공개 전/);
  assert.doesNotMatch(site.split('## 451')[1], /331MB|450은 Google Play 심사 중/);
});
