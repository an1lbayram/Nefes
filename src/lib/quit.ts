import type { Profile } from "./schema";
import { localInstant } from "./time";

/** The moment the person set as their quit time. */
export function quitInstant(profile: Pick<Profile, "quitDate" | "quitTime">): number {
  return localInstant(profile.quitDate, profile.quitTime);
}
