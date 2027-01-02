import { driverHubReleaseState } from "@/lib/driver-hub-release";
import { memberAccess } from "@/lib/driver-members";

export async function GET() {
  const { publicVersion, playUrl, currentNotes, rolloutNotice, freeHeadline } = driverHubReleaseState();
  // Keep the app's version check available even if membership verification is unavailable.
  const releaseNotes = await memberAccess() === 200 ? currentNotes : [freeHeadline];
  return Response.json({ publicVersion, versionCode: publicVersion, playUrl, releaseNotes, rolloutNotice },
    { headers: { "Cache-Control": "private, no-store", Vary: "Cookie" } });
}
