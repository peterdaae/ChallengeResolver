// A heart button with a like count. It loads its own data, like CommentsSection,
// so the details screen only needs <LikeButton challengeId=... />.
import React, { useEffect, useState } from "react";
import { Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { getLikeInfo, likeChallenge, unlikeChallenge } from "@/api/likeApi";

export default function LikeButton({ challengeId }: { challengeId: string }) {
    const [count, setCount] = useState(0);
    const [liked, setLiked] = useState(false);
    // Blocks double taps while a request is running
    const [busy, setBusy] = useState(false);

    // Load the count and our own like status when the component appears
    useEffect(() => {
        async function load() {
            try {
                const info = await getLikeInfo(challengeId);
                setCount(info.count);
                setLiked(info.liked);
            } catch {
                // If loading fails the button just shows 0 and not liked
            }
        }
        load();
    }, [challengeId]);

    async function handlePress() {
        if (busy) return;
        setBusy(true);
        const wasLiked = liked;

        // Change the screen first, so the button feels instant,
        // then save to Firestore. If saving fails, we put the old values back.
        setLiked(!wasLiked);
        setCount((c) => c + (wasLiked ? -1 : 1));

        try {
            if (wasLiked) {
                await unlikeChallenge(challengeId);
            } else {
                await likeChallenge(challengeId);
            }
        } catch {
            setLiked(wasLiked);
            setCount((c) => c + (wasLiked ? 1 : -1));
        } finally {
            setBusy(false);
        }
    }

    return (
        <TouchableOpacity
            className="flex-row items-center rounded-full bg-white/15 px-3 py-1.5"
            onPress={handlePress}
        >
            <Ionicons
                name={liked ? "heart" : "heart-outline"}
                size={18}
                color={liked ? "#FCA5A5" : "#FFFFFF"}
            />
            <Text className="ml-1.5 text-sm font-bold text-white">{count}</Text>
        </TouchableOpacity>
    );
}