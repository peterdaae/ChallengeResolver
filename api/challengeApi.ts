import {
    collection,
    addDoc,
    getDocs,
    getDoc,
    doc,
    query,
    orderBy,
    serverTimestamp,
    updateDoc,
    deleteDoc,
    where
} from "firebase/firestore";
import { db, auth } from "@/firebaseConfig";
import { ChallengeData, NewChallengeData } from "@/utils/challengeData";

// The API layer for challenges, so screens never talk to Firestore directly. Based on the
// lecturer's postApi.ts and the getMyPosts query in queryApi.ts from the Postify code (Lin, 2026),
// changed to work with challenges instead of posts.
const CHALLENGES_COLLECTION = "challenges";

export async function createChallenge(data: NewChallengeData): Promise<void> {
    const user = auth.currentUser

     // Guard: stop here if no one is signed in, since a challenge needs a real author
    if (!user) throw new Error("You need to be signed in to an account, to create a challenge!");

    await addDoc(collection(db, CHALLENGES_COLLECTION), {

        ...data,
        authorId: user.uid, // From the real user in FIrebase
        createdAt: serverTimestamp()

    });
}

//Updates an existing challenge from Firestore. Only the auther should be able to do this
//We use Partial<NewChallengeData> here so that only the changed fields can be sent. 
export async function updateChallenge(
    id: string,
    changes: Partial<NewChallengeData>
): Promise<void> {
    // auth.currentUser is the signed in Firebase user, or null if no one is signed in
    const user = auth.currentUser;
    if (!user) throw new Error("You must be signed in to edit a challenge.");

    //doc() points at one specific doc, in this case it would be challenges/<id>
    const ref = doc(db, "challenges", id);

    //Red doc to check who is the owner
    const snap = await getDoc(ref);
    if (!snap.exists()) throw new Error("Challenge not found.");

    //Ownership check, auther id is svaed form Firebase user when the challenge is created
    // This just works as a message to the user to let them know thye can only change
    // their own challenges. Real protection lays in Firestore.
    if (snap.data().authorId != user.uid) {
        throw new Error("You can only edit your own challenges.");
    }

    // updateDoc only changes the given fields and leaves the rest as they are
    await updateDoc(ref, changes);

}

//Delete a challenge, follows the same pattern as updateChallenge, checks for sign in
//checks for existing doc and ownership, and then it does the action.
export async function deleteChallenge(id: string): Promise<void> {

    const user = auth.currentUser;
    if (!user) throw new Error("You must be sifned in to delete a challenge.");

    const ref = doc(db, "challenges", id);
    const snap = await getDoc(ref);
    if (!snap.exists()) throw new Error("Challenge not found.");

    if (snap.data().authorId !== user.uid) {
        throw new Error("You can only delete your own challenges.");
    }

    await deleteDoc(ref);


}

export async function getAllChallenges(
    sortOrder: "asc" | "desc" = "desc"
): Promise<ChallengeData[]> {
    const snapshot = await getDocs(
        query(collection(db, CHALLENGES_COLLECTION), orderBy("createdAt", "desc"))
    );
    return snapshot.docs.map((document) => ({ id: document.id, ...document.data() } as ChallengeData));

};

export async function getChallengeById(id: string): Promise<ChallengeData | null> {

    const snap = await getDoc(doc(db, CHALLENGES_COLLECTION, id));
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data() } as ChallengeData;

}

export async function getMyChallenges(
    userId: string,
    sortOrder: "asc" | "desc" = "desc"
): Promise<ChallengeData[]> {
    const snapshot = await getDocs(
        query(collection(db, CHALLENGES_COLLECTION), where("authorId", "==", userId))
    );
    const challenges = snapshot.docs.map(
        (document) => ({ id: document.id, ...document.data() } as ChallengeData)
    );

    return challenges.sort((a, b) => {
        const aTime = a.createdAt?.seconds ?? 0;
        const bTime = b.createdAt?.seconds ?? 0;
        return sortOrder === "asc" ? aTime - bTime : bTime - aTime;
    });
}

