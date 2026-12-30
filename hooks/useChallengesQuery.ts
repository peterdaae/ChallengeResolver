// Hooksthat are built the same way as useMyPostsQuery in usePostsQuery.ts, but read challenges and progress instead of posts.
import { useQuery } from "@tanstack/react-query";
import { getMyChallenges, getAllChallenges } from "@/api/challengeApi";
import { getMyProgress } from "@/api/progressApi";
import { getLikeCounts } from "@/api/likeApi";
import { getCommentCounts } from "@/api/commentApi";

// Gets the challenges the signed-in user has created.
// The query does not run until we have a userId, and it runs again when sortOrder changes.
export function useMyChallengesQuery(
  userId: string | undefined,
  sortOrder: "asc" | "desc" = "desc"
) {
  return useQuery({
    queryKey: ["challenges", "mine", userId, sortOrder],
    queryFn: () => getMyChallenges(userId!, sortOrder),
    enabled: !!userId,
  });
}

// Gets the signed-in user's progress, so each challenge card can show its status.
export function useMyProgressQuery(userId: string | undefined) {
  return useQuery({
    queryKey: ["progress", "mine", userId],
    queryFn: () => getMyProgress(userId!),
    enabled: !!userId,
  });
}

// Gets every shared challenge, so the profile can count how many the user has not started yet.
export function useAllChallengesQuery() {
  return useQuery({
    queryKey: ["challenges", "all"],
    queryFn: () => getAllChallenges("desc"),
  });
}

// Number of likes per challenge, { challengeId: number }, so the cards can show the counts.
export function useLikeCountsQuery() {
  return useQuery({
    queryKey: ["likes", "counts"],
    queryFn: () => getLikeCounts(),
  });
}

// Number of comments per challenge, same idea as the like counts.
export function useCommentCountsQuery() {
  return useQuery({
    queryKey: ["comments", "counts"],
    queryFn: () => getCommentCounts(),
  });
}