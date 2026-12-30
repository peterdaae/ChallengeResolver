import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "@/firebaseConfig";

// Uploads one local image to Firebase Storage and returns its download URL, so the URL can be saved in Firestore.
// The path starts with posts/{userId}, which the storage rules require, and we use the challenge id as uploadId.
// Taken from the lecturer's code from Session 7, Firebase Storage (Lin, 2026).
export async function uploadImage(
  localUri: string,
  userId: string,
  uploadId: string,
  index: number
): Promise<string> {
  const response = await fetch(localUri);
  const blob = await response.blob();

  const path = `posts/${userId}/${uploadId}/${index}_${Date.now()}.jpg`;
  const storageRef = ref(storage, path);

  await uploadBytes(storageRef, blob);
  return getDownloadURL(storageRef);
}
