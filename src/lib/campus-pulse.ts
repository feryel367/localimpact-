import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { useCases } from "@/container";
import { CAMPUS_PULSE_TAG } from "./cache-tags";

/** Shared by every visitor, so it is cached and refreshed whenever a report changes. */
export async function getCampusPulse() {
  "use cache";
  cacheLife("minutes");
  cacheTag(CAMPUS_PULSE_TAG);

  return useCases.getCampusPulse.execute();
}
