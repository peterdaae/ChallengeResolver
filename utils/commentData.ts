// Types for comments on a challenge.
export interface CommentData {
    challengeId: string;
    authorId: string;
    authorName: string;
    comment: string;
    createdAt?: any;
}

export interface CommentObject {
    id: string;
    comment: CommentData;
}