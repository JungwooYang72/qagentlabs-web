import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'QAgent Driver Hub | 설치·무료 이용 안내',
  description: 'Driver Hub Google Play 설치·업데이트와 현재 공개 버전 449 안내. 카카오T·티맵·콜마너를 2027년 2월 1일 낮 12시(한국시간)까지 별도 신청·입금 없이 무료 이용할 수 있습니다.',
  alternates: { canonical: 'https://www.qagentlabs.com/driver-hub' },
};

export default function DriverHubLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
