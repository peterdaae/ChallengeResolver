import { collection, doc, getDoc, getDocs, query, setDoc, where, serverTimestamp } from "firebase/firestore";
import { db, auth } from "@/firebaseConfig";
import { ProgressData } from "@/utils/challengeData";
import { uploadImage } from "@/api/imageApi";

// Progress qill be tracked per user, the challenges are shared but the progress shall not be.
// Document id = `${userId}_${challengeId}`, so one user can only have one progress
// document per challenge, and we can read it directly without a query.

const PROGRESS_COLLECTION = "progress";

// All progress docs for one user as a lookup tbale { challengeId: ProgressData }.
// Used on home so each card can show the specific users status.
export async function getMyProgress(
    userId: string): Promise<Record<string, ProgressData>> {

    const snapshot = await getDocs(
        query(collection(db, PROGRESS_COLLECTION), where("userId", "==", userId))
    );

    const result: Record<string, ProgressData> = {};
    snapshot.docs.forEach((document) => {
        const data = document.data() as ProgressData;
        result[data.challengeId] = data;
    });
    return result;

}

// progress for one challenge or null if not started.
export async function getProgress(challengeId: string): Promise<ProgressData | null> {

    const user = auth.currentUser;
    if (!user) throw new Error("You must be logged in");

    const snap = await getDoc(doc(db, PROGRESS_COLLECTION,  `${user.uid}_${challengeId}`));
    return snap.exists() ? (snap.data() as ProgressData) : null

}


// Marks a challenge as "in progress" for the signed in user.
// Will show nothing if its already in progress or completed for the user,
// so the progress is not overwritten somehow
export async function startChallenge(challengeId: string): Promise<void> {
    
    const user = auth.currentUser
    if (!user) throw new Error("You must be logged in to start a challenge");

    const ref = doc(db, PROGRESS_COLLECTION, `${user.uid}_${challengeId}`);
    const existing = await getDoc(ref);
    if (existing.exists()) return;

    await setDoc(ref, {

        userId: user.uid,
        challengeId,
        status: "in_progress",
        imageUrls: [],
        startedAt: serverTimestamp(),
    });
}

// Completes a challenge for the signed in user.
// First every photo is uploaded to Firebase Storage (like in session 7), 
// then the progress document is updated with status "completed", the answer and
// the photo urls. If an upload fails we throw before the status changes so the challenge
// will never be completed with no photos.
export async function completeChallenge(
    challengeId: string,
    answer: string,
    localImages: string[]
): Promise<void> {

    const user = auth.currentUser;
    if(!user) throw new Error("You must be logged in to complete a challenge");

    const imageUrls: string[] = [];
    for (let i = 0; i <localImages.length; i++) {

        imageUrls.push(await uploadImage(localImages[i], user.uid, challengeId, i));

    }

    await setDoc(
        doc(db, PROGRESS_COLLECTION, `${user.uid}_${challengeId}`),
        {
            userId: user.uid,
            challengeId,
            status: "completed",
            answer,
            imageUrls,
            completedAt: serverTimestamp(),
        },
        { merge: true }
    );
}