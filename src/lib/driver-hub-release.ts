import "server-only";
import data from "@/content/driver-hub.json";
import { releaseState } from "./driver-hub-state.mjs";

export function driverHubReleaseState() {
  return releaseState(data);
}
