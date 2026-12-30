import { ProgressData, ChallengeData, StatusFilter } from "@/utils/challengeData";

// Here we make heper function for the challenges that will not have any
// react or firabse on them. Just to be tested and reused.

// Simple function that compares the users answer with the correct one.
// trim() just removes empty spaces and lowercase ignos cased letters.
export function isAnswerCorrect(input: string, correctAnswer: string) : boolean {

    return input.trim().toLowerCase() === correctAnswer.trim().toLowerCase();

}



// This formula (Haversine formula) does not come form the leacturer and has been made with
// help from Claude (Anthropic). The idea is that it treats the distance in meteres
// between two GPS points.

export function distanceInMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {

    const radius = 6371000; // earth radius in meters
    const toRad = (deg: number) => (deg * Math.PI) / 180;

    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

        const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;

    return radius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Points for the signed-in user: 1 point per completed challenge.
// The points are counted from the progress documents, so they are not stored anywhere
// and can never be out of sync with what the user has actually completed.
export function countPoints(progress: Record<string, ProgressData> | undefined): number {

    if (!progress) return 0;
    return Object.values(progress).filter((p) => p.status === "completed").length;

}

// Returns only challenges with the chosen status for this user.
// The status is not stored on the challenge itself, it comes from the user's progress,
// so we filter here in the app instead of with a Firestore query. This is better because
// We are not working with large amounts of challenges and is instant
export function filterChallengesByStatus(
    challenges: ChallengeData[],
    progress: Record<string, ProgressData>,
    filter: StatusFilter
): ChallengeData[] {

    if (filter === "all") return challenges;
    return challenges.filter((c) => (progress[c.id]?.status ?? "not_started") === filter);

}