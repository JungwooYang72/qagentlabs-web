import { driverHubReleaseState } from "@/lib/driver-hub-release";

export function GET() {
  const { publicVersion, playUrl, currentNotes, rolloutNotice } = driverHubReleaseState();
  return Response.json({ publicVersion, versionCode: publicVersion, playUrl, releaseNotes: currentNotes, rolloutNotice },
    {headers:{"Cache-Control":"no-store"}});
}
