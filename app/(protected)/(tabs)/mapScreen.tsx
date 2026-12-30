import React, { useState, useCallback } from "react";
import { View, Text, ActivityIndicator, TouchableOpacity } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useAuth } from "@/context/AuthContext";
import { ChallengeData, ChallengeStatus } from "@/utils/challengeData";
import { getAllChallenges } from "@/api/challengeApi";
import { getMyProgress } from "@/api/progressApi";
import AllChallengesMapView from "@/components/AllChallengesMapView";
import StatusBadge from "@/components/StatusBadge";
import { STATUS_COLOR } from "@/utils/mapUtils";


// Map tab one coloured radius circle for every challenge.
// AllChallengesMapView is platform specific, like in Session 12:
// AllChallengesMapView.native.tsx -> react-native-maps (iOS)
// AllChallengesMapView.tsx        -> Google Maps JavaScript API (web)

export default function MapScreen() {

    const { user } = useAuth();
    const router = useRouter();

    const [challenges, setChallenges] = useState<ChallengeData[]>([]);
    const [statuses, setStatuses] = useState<Record<string, ChallengeStatus>>({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // The challenge the user tapped on the map, shown in the card at the bottom
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const selected = challenges.find((c) => c.id === selectedId);

    useFocusEffect(
        useCallback(() => {
            async function load() {
                if (!user) return;
                try {
                    setError("");
                    const [all, progress] = await Promise.all([
                        getAllChallenges("desc"),
                        getMyProgress(user.uid)
                    ]);
                    setChallenges(all);

                    //No progress doc == not started
                    const lookup: Record<string, ChallengeStatus> = {};
                    all.forEach((c) => {
                        lookup[c.id] = progress[c.id]?.status ?? "not_started";
                    });
                    setStatuses(lookup);
                } catch (e: any) {
                    setError(e.message ?? "Could not load the challenges.")
                } finally {
                    setLoading(false)
                }
            }
            load();
        }, [user])
    );

    if (loading) {
        return (
            <View className="flex-1 items-center justify-center bg-[#EEF2EA]">
                <ActivityIndicator size="large" color="#065F46" />
            </View>
        );
    }

    if (error) {
        return (
            <View className="flex-1 items-center justify-center bg-[#EEF2EA] p-5">
                <Text className="text-center text-[15px] text-red-700">{error}</Text>
            </View>
        );
    }

    return (
        <View className="flex-1 bg-[#EEF2EA]">
            {/* Banner with the number of challenges and a small colour legend */}
            <View className="border-b border-emerald-900/10 bg-white px-4 py-3">
                <Text className="text-base font-semibold text-green-950">
                    {challenges.length === 0
                        ? "No challenges yet. Create one on the Home tab."
                        : `${challenges.length} challenge${challenges.length > 1 ? "s" : ""} on the map. Tap a circle to see it.`}
                </Text>
                <View className="mt-1.5 flex-row gap-4">
                    <Legend color={STATUS_COLOR.not_started} label="Not started" />
                    <Legend color={STATUS_COLOR.in_progress} label="In progress" />
                    <Legend color={STATUS_COLOR.completed} label="Completed" />
                </View>
            </View>

            {/* The card sits on top of the map (absolute), so the map keeps its full size */}
            <View className="flex-1">
                <AllChallengesMapView
                    challenges={challenges}
                    statuses={statuses}
                    selectedId={selectedId}
                    onSelect={setSelectedId}
                />

                {selected && (
                    <View className="absolute bottom-8 left-3 w-[85%] max-w-md flex-row items-center rounded-md border border-emerald-900/15 bg-white p-3 shadow-lg">
                        <View className="mr-3 flex-1">
                            <Text className="text-base font-bold text-green-950" numberOfLines={1}>
                                {selected.title}
                            </Text>
                            <Text className="mt-0.5 text-xs text-stone-600" numberOfLines={1}>
                                {selected.location.address ?? "Pinned location"} · {selected.challengeRadiusMeters} m
                            </Text>
                            <View className="mt-1.5 self-start">
                                <StatusBadge status={statuses[selected.id] ?? "not_started"} />
                            </View>
                        </View>
                        <TouchableOpacity
                            className="flex-row items-center rounded-md bg-emerald-800 px-4 py-2.5"
                            onPress={() =>
                                router.push({ pathname: "/challengeDetails/[id]", params: { id: selected.id } })
                            }
                        >
                            <Text className="font-bold text-white">Open</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>
        </View>
    );

    // A coloured dot with a label
    function Legend({ color, label }: { color: string; label: string }) {
        return (
            <View className="flex-row items-center">
                <View className="mr-2 h-4 w-4 rounded-full" style={{ backgroundColor: color }} />
                <Text className="text-sm font-semibold text-stone-700">{label}</Text>
            </View>
        );
    }
}