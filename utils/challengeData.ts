import { Timestamp } from "firebase/firestore";

export interface ChallengeLocation {

  latitude: number;
  longitude: number;
  address?: string //Used so that user can easily read the address

}

// The data needed to create a new challenge, filled in by the user in the ChallengeForm.
// It has no id, authorId or createdAt yet, since Firebase adds those when it is saved which is very helpful
export interface NewChallengeData {
  title: string;
  description: string;
  question: string;
  correctAnswer: string;
  location: ChallengeLocation;
  challengeRadiusMeters: number;
  author: string;
}

// A challenge as it is stored in Firestore. It extends NewChallengeData, so it has all the
// same fields plus the document id, the authorId of the creator and when it was created.
export interface ChallengeData extends NewChallengeData {
  id: string;
  authorId: string;
  createdAt?: Timestamp;
}

// Every user has three status, all is for all challenges whether started
export type ChallengeStatus = "not_started" | "in_progress" | "completed";
export type StatusFilter = "all" | ChallengeStatus;

// One document per user and challenge. No Doc will equal not started.
// The userId is important as its the firebase ID the progress belongs too
export interface ProgressData {
  userId: string;
  challengeId: string;
  status: ChallengeStatus;
  answer?: string; 
  imageUrls?: string[]; 
  startedAt?: Timestamp;
  completedAt?: Timestamp;
}