import type { Metadata } from 'next';
import { driverHubReleaseState } from '@/lib/driver-hub-release';

export function generateMetadata(): Metadata {
  const release = driverHubReleaseState();
  return {
    title: 'QAgent Driver Hub | 무료 다운로드·회원 안내',
    description: `Driver Hub Google Play 설치·업데이트와 현재 공개 버전 ${release.publicVersion} 안내. 카카오T·티맵·콜마너 지원. ${release.freeHeadline} ${release.freeNotice}`,
    alternates: { canonical: 'https://www.qagentlabs.com/driver-hub' },
  };
}

export default function DriverHubLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
