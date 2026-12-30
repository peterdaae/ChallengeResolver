import { TouchableOpacity, Text, View } from "react-native";
import React from "react";
import { ChallengeData, ChallengeStatus } from "@/utils/challengeData";
import { Link } from "expo-router";
import StatusBadge, { STATUS_STYLE } from "@/components/StatusBadge";
import { Ionicons } from "@expo/vector-icons";


// The status is passed in by Home, which loads users progress.
// likeCount and commentCount are optional the counts row is only shown when a screen passes them.
type ChallengeCardProps = {
    challenge: ChallengeData;
    status: ChallengeStatus;
    likeCount?: number;
    commentCount?: number;
};

export default function ChallengeCard({ challenge, status, likeCount, commentCount }: ChallengeCardProps) {
    return (
        // We use link here to navigate to the details screen. The pathname is the same
        // as the file challengeDetails/[id].tsx, and the params fill in the [id].
        // asChild lets TouchableOpacity act as the link itself instead of Link wraping 
        // an extra elemnet around it
        <Link
            href={{ pathname: "/challengeDetails/[id]", params: { id: challenge.id } }}
            asChild
        >
            {/* Left edge colour comes from STATUS_STYLE[status].edge. Claude (Anthropic), helped with syntax. */}
            <TouchableOpacity
                className={`mx-4 mb-3 flex-row items-start rounded-xl border border-l-4 border-emerald-900/15 bg-white p-4 ${STATUS_STYLE[status].edge}`}
            >
                <View className="flex-1 pr-3">
                    <Text className="text-lg font-semibold text-green-950">{challenge.title}</Text>
                    {/* numberOfLines cuts long descriptions so the cards get similar heights */}
                    <Text className="mt-1 text-sm text-stone-600" numberOfLines={2}>
                        {challenge.description}
                    </Text>
                    <Text className="mt-2 text-sm text-stone-600">
                        {challenge.location.address ?? "Pinned location"} · {challenge.challengeRadiusMeters} m
                    </Text>

                    {/* Like and comment counts. Only shown when the screen passes both numbers,
                        so a screen that does not have them (like Profile) shows no 0 and 0 by mistake. */}
                    {likeCount !== undefined && commentCount !== undefined && (
                        <View className="mt-3 flex-row items-center gap-4">
                            <View className="flex-row items-center">
                                <Ionicons name="heart-outline" size={16} color="#78716C" />
                                <Text className="ml-1 text-sm font-semibold text-stone-600">{likeCount}</Text>
                            </View>
                            <View className="flex-row items-center">
                                <Ionicons name="chatbubble-outline" size={15} color="#78716C" />
                                <Text className="ml-1 text-sm font-semibold text-stone-600">{commentCount}</Text>
                            </View>
                        </View>
                    )}
                </View>

                <StatusBadge status={status} />
            </TouchableOpacity>
        </Link>
    );
}