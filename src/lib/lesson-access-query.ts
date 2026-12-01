import { queryOptions, useQuery } from "@tanstack/react-query";
import { getLessonAccess } from "./student-controls.functions";
import { useNow } from "./launch-offer";
export const lessonAccessQuery = queryOptions({ queryKey: ["lesson-access"], queryFn: () => getLessonAccess(), staleTime: 0, refetchInterval: 30000 });
export function useLessonAccess() {
  const now = useNow();
  return { ...useQuery(lessonAccessQuery), now };
}