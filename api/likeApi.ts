// Like API. One document per like, with the id `${uid}_${challengeId}`.
// Because the id is built from both, the same user can never like the same
// challenge twice (a second like just overwrites the first).
import { collection, deleteDoc, doc, getDocs, query, serverTimestamp, setDoc, where } from "firebase/firestore";
import { db, auth } from "@/firebaseConfig";

const LIKES_COLLECTION = "likes";

// Returns how many likes a challenge has, and whether the signed-in user has liked it.
// One query is enough since we count all documents and check if one of them is ours.
export async function getLikeInfo(challengeId: string): Promise<{ count: number; liked: boolean }> {
    const q = query(collection(db, LIKES_COLLECTION), where("challengeId", "==", challengeId));
    const snapshot = await getDocs(q);
    const uid = auth.currentUser?.uid;
    return {
        count: snapshot.size,
        liked: snapshot.docs.some((d) => d.data().userId === uid),
    };
}

export async function likeChallenge(challengeId: string): Promise<void> {
    const user = auth.currentUser;
    if (!user) throw new Error("You must be signed in to like a challenge.");
    // userId is always the real UID, never data from the caller
    await setDoc(doc(db, LIKES_COLLECTION, `${user.uid}_${challengeId}`), {
        challengeId,
        userId: user.uid,
        createdAt: serverTimestamp(),
    });
}

export async function unlikeChallenge(challengeId: string): Promise<void> {
    const user = auth.currentUser;
    if (!user) throw new Error("You must be signed in to remove a like.");
    await deleteDoc(doc(db, LIKES_COLLECTION, `${user.uid}_${challengeId}`));
}

// Counts the likes of every challenge in one query, e.g. { challengeId1: 3, challengeId2: 1 }.
// Home needs the numbers for all cards at once, so one query is better than one per card.
export async function getLikeCounts(): Promise<Record<string, number>> {
    const snapshot = await getDocs(collection(db, LIKES_COLLECTION));
    const counts: Record<string, number> = {};
    snapshot.docs.forEach((d) => {
        const challengeId = d.data().challengeId as string;
        counts[challengeId] = (counts[challengeId] ?? 0) + 1;
    });
    return counts;
}