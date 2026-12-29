import data from "@/content/driver-hub.json";

export function driverHubReleaseState() {
  const currentNotes = data.releaseNotes[String(data.publicVersion) as keyof typeof data.releaseNotes];
  const pending = data.submittedVersion > data.publicVersion;
  return {
    ...data,
    currentNotes,
    pending,
    pendingNotes: pending ? data.releaseNotes[String(data.submittedVersion) as keyof typeof data.releaseNotes] : [],
  };
}
