import { queryOptions, useQuery } from "@tanstack/react-query";
import { getLessonAccess } from "./student-controls.functions";
import { useNow } from "./launch-offer";
import { accountKey, localAccountId } from "./local-account";
import { asPlan } from "./plans";

type Access = Awaited<ReturnType<typeof getLessonAccess>>;
const emptyAccess: Access = { temporaryExpiresAt: null, freeFrom: null, freeTo: null, paidPlan: "free", isAdmin: false };

/** Only lesson availability persists, never an administrator role or authority to call the cloud. */
export async function loadLessonAccess(): Promise<Access> {
  const owner = localAccountId();
  const key = accountKey("nanolingo:offline-lessons", owner);
  if (!navigator.onLine) {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
      if (owner && stored && typeof stored === "object") {
        const row = stored as Record<string, unknown>;
        return {
          temporaryExpiresAt: typeof row["temporaryExpiresAt"] === "string" ? row["temporaryExpiresAt"] : null,
          freeFrom: typeof row["freeFrom"] === "number" ? row["freeFrom"] : null,
          freeTo: typeof row["freeTo"] === "number" ? row["freeTo"] : null,
          paidPlan: asPlan(row["paidPlan"]),
          isAdmin: false,
        };
      }
    } catch { /* No saved entitlement: the free starter lesson remains open. */ }
    return { ...emptyAccess };
  }
  const access = await getLessonAccess();
  if (owner && owner === localAccountId()) {
    const { isAdmin: _role, ...lessons } = access;
    try { localStorage.setItem(key, JSON.stringify(lessons)); } catch { /* Device storage may be full. */ }
  }
  return access;
}

export const lessonAccessQuery = queryOptions({ queryKey: ["lesson-access"], queryFn: loadLessonAccess, networkMode: "always", staleTime: 0, refetchInterval: 30000 });
export function useLessonAccess() {
  const now = useNow();
  return { ...useQuery(lessonAccessQuery), now };
}