import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    query,
    serverTimestamp,
    updateDoc,
    where,
} from "firebase/firestore";
import { db, auth } from "@/firebaseConfig";
import { CommentData, CommentObject } from "@/utils/commentData";

// The API layer for comments. Based on the lecturer's commentApi.ts from the Postify code (Lin, 2026),
// but changed for challenges: each comment stores its challengeId, so we find a challenge's comments
// with one where() query instead of keeping a list of comment ids on the challenge
const COMMENTS_COLLECTION = "comments";

export async function addComment(challengeId: string, text: string): Promise<void> {

  const user = auth.currentUser;
  if (!user) throw new Error("You must be logged in to comment.");

  // authorId is always the real UID, never data from caller
  await addDoc(collection(db, COMMENTS_COLLECTION), {

    challengeId,
    authorId: user.uid,
    // Email is not used as a fallback, since comments are readable by every signed-in user
    authorName: user.displayName ?? "Anonymous",
    comment: text,
    createdAt: serverTimestamp(),
  });
}

export async function getCommentsForChallenge(challengeId: string): Promise <CommentObject[]> {
  
  const q = query(collection(db, COMMENTS_COLLECTION), where("challengeId", "==", challengeId));
  const snapshot = await getDocs(q);
  const comments = snapshot.docs.map((d) => ({ id: d.id, comment: d.data() as CommentData}));

  //Newest first we sort it here so Firestore foes not need more indexes.
  return comments.sort(
    (a, b) => (b.comment.createdAt?.toMillis?.() ?? 0) - (a.comment.createdAt?.toMillis?.() ?? 0)
  )

}

export async function updateComment(commentId: string, text: string): Promise<void> {

  const user = auth.currentUser;
  if (!user) throw new Error("You must be logged in to edit a comment.");
  const snap = await getDoc(doc(db, COMMENTS_COLLECTION, commentId));
  if(!snap.exists()) throw new Error("Comment not found.");
  if ((snap.data() as CommentData).authorId !== user.uid) {
    throw new Error("You can only edit your own comments.");
  }

  await updateDoc(doc(db, COMMENTS_COLLECTION, commentId), {comment: text});

}

export async function deleteComment(commentId: string): Promise<void> {
    const user = auth.currentUser;
    if (!user) throw new Error("You must be signed in to delete a comment.");
    await deleteDoc(doc(db, COMMENTS_COLLECTION, commentId));
}

// Same idea as getLikeCounts, the number of comments per challenge, in one query.
export async function getCommentCounts(): Promise<Record<string, number>> {
    const snapshot = await getDocs(collection(db, COMMENTS_COLLECTION));
    const counts: Record<string, number> = {};
    snapshot.docs.forEach((d) => {
        const challengeId = (d.data() as CommentData).challengeId;
        counts[challengeId] = (counts[challengeId] ?? 0) + 1;
    });
    return counts;
}