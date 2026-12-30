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
  for (const note of data.releaseNotes[450]) assert.ok(notices.site.includes(note));
  assert.match(notices.site, /도착 후보가 모두 C등급 이상/);
  assert.match(notices.cafe, /현재 Google Play 공개 버전은 449/);
  assert.doesNotMatch(notices.cafe, /450|심사 중|한 번 눌러|참여 신청|331MB/);
});

test('공개 확인 후 publicVersion 한 곳만 올리면 심사 문구가 사라진다', () => {
  const notices = renderDriverHubNotices({ ...data, publicVersion: 450 });
  assert.match(notices.site, /현재 Google Play 공개 버전: 450/);
  assert.doesNotMatch(notices.site, /심사 중/);
  assert.match(notices.cafe, /현재 Google Play 공개 버전은 450/);
  assert.ok(notices.cafe.includes(data.returnNotice450) && notices.cafe.includes(data.playUrl));
  for (const note of data.releaseNotes[450]) assert.ok(notices.cafe.includes(note));
  assert.doesNotMatch(notices.cafe, /심사 중/);
});

test('변경 내역이 없는 버전은 배포용 공지를 생성하지 않는다', () => {
  assert.throws(() => renderDriverHubNotices({ ...data, publicVersion: 451, submittedVersion: 451 }));
});

test('무료 안내에 날짜나 영구 무료 약속을 넣지 않는다', () => {
  const { site, cafe } = renderDriverHubNotices(source);
  for (const notice of [site, cafe]) {
    assert.match(notice, /현재 무료/);
    assert.match(notice, /유료 전환 시 공식 사이트에 사전 공지/);
    assert.match(notice, /자동 결제되지 않습니다/);
    assert.match(notice, /승인 정보의 유효 기한/);
    assert.doesNotMatch(notice, /1월 31일|2월 1일|2027-02-01|영구 무료|평생 무료|undefined/);
  }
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
