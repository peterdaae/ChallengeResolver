import { View, Text } from "react-native";
import React from "react";
import { ChallengeStatus } from "@/utils/challengeData";

// Label and NativeWind classes for each status, kept in one place.
// The full class names are written out so NativeWind can find them in the source.
// The structure (a Record keyed by status, with edge added so the card can
// reuse it) was suggested by Claude (Anthropic). We asked for help making the coloured left
// edge, and picked this direction due to it being a good choice we think
export const STATUS_STYLE: Record<
    ChallengeStatus,
    { label: string; box: string; text: string; edge: string }
> = {
    not_started: {
        label: "Not started",
        box: "bg-stone-200",
        text: "text-stone-600",
        edge: "border-l-stone-300",
    },
    in_progress: {
        label: "In progress",
        box: "bg-amber-100",
        text: "text-amber-900",
        edge: "border-l-amber-400",
    },
    completed: {
        label: "Completed",
        box: "bg-emerald-100",
        text: "text-emerald-900",
        edge: "border-l-emerald-700",
    },
};

// Shows the status as a small badge, using the label and colours from STATUS_STYLE.
export default function StatusBadge({ status }: { status: ChallengeStatus }) {
    const s = STATUS_STYLE[status];
    return (
        <View className={`self-start rounded-md px-2.5 py-1 mb-1.5 ${s.box}`}>
            <Text className={`text-xs font-semibold ${s.text}`}>{s.label}</Text>
        </View>
    );
}