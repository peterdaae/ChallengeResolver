import { useState, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity } from "react-native";
import { useFocusEffect } from "expo-router";
import React from "react";
import { useAuth } from "@/context/AuthContext";
import { ChallengeData, NewChallengeData } from "@/utils/challengeData";
import { createChallenge, getAllChallenges } from "@/api/challengeApi";
import ChallengeCard from "@/components/ChallengeCard";
import ChallengeForm from "@/components/ChallengeForm";
import { getMyProgress } from "@/api/progressApi";
import { ProgressData, ChallengeStatus, StatusFilter as StatusFilterValue } from "@/utils/challengeData";
import Toast from "react-native-toast-message";
import { countPoints, filterChallengesByStatus } from "@/utils/challengeUtils";
import StatusFilter from "@/components/StatusFilter";
// Icon set that ships with Expo (@expo/vector-icons)
import { Ionicons } from "@expo/vector-icons";
import { getLikeCounts } from "@/api/likeApi";
import { getCommentCounts } from "@/api/commentApi";

export default function Home() {
  const { user } = useAuth();
  const [challenges, setChallenges] = useState<ChallengeData[]>([]);
  const [formVisible, setFormVisible] = useState(false);

  // Lookup tables { challengeId: number } with the number of likes and comments per challenge
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>({});
  const [commentCounts, setCommentCounts] = useState<Record<string, number>>({});

  // Which status the list is filtered on. all filter is the default, so nothing is hidden.
  const [filter, setFilter] = useState<StatusFilterValue>("all");

  // Lookup table { challengeId: ProgressData } for the signed-in user
  const [progress, setProgress] = useState<Record<string, ProgressData>>({});

  async function loadChallenges() {
    // We need the logged in user to load their progress
    if (!user) return;
    try {
      // Load the shared challenges and the progress for this user at the same time.
      // The like and comment counts are loaded in the same round.
      const [fetched, myProgress, likes, comments] = await Promise.all([
        getAllChallenges("desc"),
        getMyProgress(user.uid),
        getLikeCounts(),
        getCommentCounts(),
      ]);
      setChallenges(fetched);
      setProgress(myProgress);
      setLikeCounts(likes);
      setCommentCounts(comments);
    } catch (e: any) {
      Toast.show({ type: "error", text1: "Could not load challenges", text2: e.message });
    }
  }

  // No progress document means the user has not started the challenge
  function statusOf(challengeId: string): ChallengeStatus {
    return progress[challengeId]?.status ?? "not_started";
  }

  // Reload every time the screen gets focus, same pattern as we have learned in lecture
  useFocusEffect(
    useCallback(() => {
      loadChallenges();
    }, [user])
  );

  async function handleNewChallenge(challenge: NewChallengeData) {
    try {
      await createChallenge(challenge);
      Toast.show({ type: "success", text1: "Challenge created" });
      await loadChallenges();
    } catch (e: any) {
      Toast.show({ type: "error", text1: "Could not create the challenge", text2: e.message });
    }
  }

  // Display only: the name shown in the greeting, same value as passed to form
  const displayName = user?.displayName || user?.email || "";

  /*count the statuses for the stats row in the banner.*/
  const inProgressCount = challenges.filter((c) => statusOf(c.id) === "in_progress").length;
  const completedCount = challenges.filter((c) => statusOf(c.id) === "completed").length;
  const points = countPoints(progress);
  const notStartedCount = challenges.length - inProgressCount - completedCount;

  // Only the challenges that match the chosen filter are shown in the list
  const visibleChallenges = filterChallengesByStatus(challenges, progress, filter);

  return (
    <View className="flex-1 bg-[#EEF2EA]">
      <FlatList
        data={visibleChallenges}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ChallengeCard
            challenge={item}
            status={statusOf(item.id)}
            likeCount={likeCounts[item.id] ?? 0}
            commentCount={commentCounts[item.id] ?? 0}
          />
        )}
        contentContainerStyle={{ paddingBottom: 100 }}
        ListHeaderComponent={
          <View>
            { }
            <View className="overflow-hidden bg-emerald-800 px-6 pb-8 pt-8">

              { }
              <View className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-emerald-700/60" />
              <View className="absolute -bottom-20 -left-10 h-44 w-44 rounded-full bg-emerald-900/40" />

              { }
              <View className="flex-row items-center">
                <View className="h-12 w-12 items-center justify-center rounded-full border-2 border-white/70 bg-white">
                  <Text className="text-lg font-extrabold text-emerald-800">
                    {displayName.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View className="ml-3 flex-1">
                  <Text className="text-xs font-semibold uppercase tracking-widest text-emerald-200">
                    Welcome back
                  </Text>
                  <Text className="text-base font-bold text-white" numberOfLines={1}>
                    {displayName}
                  </Text>
                </View>
                <View className="ml-3 items-center rounded-md border border-white/20 bg-white/15 px-3 py-2">
                  <View className="flex-row items-center">
                    <Ionicons name="star" size={16} color="#FCD34D" />
                    <Text className="ml-1 text-xl font-extrabold text-white">{points}</Text>
                  </View>
                  <Text className="text-[10px] font-bold uppercase tracking-widest text-emerald-200">
                    Points
                  </Text>
                </View>
              </View>

              <Text className="mt-7 text-4xl font-extrabold leading-tight text-white">
                Find your next challenge
              </Text>

              { }
              <View className="mt-6 flex-row gap-3">
                <View className="flex-1 rounded-md bg-white/10 p-3">
                  <Text className="text-2xl font-extrabold text-white">{challenges.length}</Text>
                  <Text className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
                    Total
                  </Text>
                </View>
                <View className="flex-1 rounded-md bg-white/10 p-3">
                  <Text className="text-2xl font-extrabold text-amber-300">{inProgressCount}</Text>
                  <Text className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
                    In progress
                  </Text>
                </View>
                <View className="flex-1 rounded-md bg-white/10 p-3">
                  <Text className="text-2xl font-extrabold text-emerald-300">{completedCount}</Text>
                  <Text className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
                    Completed
                  </Text>
                </View>
              </View>
            </View>

            { }
            <View className="mx-4 mb-3 mt-6 flex-row items-center">
              <Ionicons name="flame" size={18} color="#065F46" />
              <Text className="ml-1.5 text-xs font-bold uppercase tracking-widest text-stone-500">
                Challenges
              </Text>
            </View>

            <View className="mb-4">
              <StatusFilter
                value={filter}
                onChange={setFilter}
                counts={{
                  all: challenges.length,
                  not_started: notStartedCount,
                  in_progress: inProgressCount,
                  completed: completedCount,
                }}
              />
            </View>
          </View>
        }
        // Shown when the list is empty: "Nothing here" if no challenges match the filter, or "No challenges yet" if there are none at all. 
        ListEmptyComponent={
          challenges.length > 0 ? (
            <View className="mx-4 mt-2 items-center rounded-md border border-emerald-900/10 bg-white p-8">
              <View className="h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
                <Ionicons name="funnel-outline" size={26} color="#065F46" />
              </View>
              <Text className="mt-3 text-lg font-extrabold text-green-950">Nothing here</Text>
              <Text className="mt-1 text-center text-sm text-stone-600">
                No challenges match this filter.
              </Text>
              <TouchableOpacity
                className="mt-4 rounded-md bg-emerald-800 px-5 py-2.5"
                onPress={() => setFilter("all")}
              >
                <Text className="font-bold text-white">Show all</Text>
              </TouchableOpacity>
            </View>
          ) : (
            // Empty state as a card, so the screen does not look broken when there is no data
            <View className="mx-4 mt-2 items-center rounded-md border border-emerald-900/10 bg-white p-8">
              <View className="h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
                <Ionicons name="trail-sign" size={26} color="#065F46" />
              </View>
              <Text className="mt-3 text-lg font-extrabold text-green-950">No challenges yet</Text>
              <Text className="mt-1 text-center text-sm text-stone-600">
                Tap the + button to create the first one.
              </Text>
            </View>
          )
        }
      />

      { }
      <TouchableOpacity
        className="absolute bottom-8 right-5 h-16 w-16 items-center justify-center rounded-md bg-emerald-800 shadow-lg"
        onPress={() => setFormVisible(true)}
      >
        <Ionicons name="add" size={32} color="#FFFFFF" />
      </TouchableOpacity>

      <ChallengeForm
        visible={formVisible}
        authorName={user?.displayName || user?.email || ""}
        onClose={() => setFormVisible(false)}
        onSubmit={handleNewChallenge}
      />
    </View>
  );
}