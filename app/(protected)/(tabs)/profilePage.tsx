import { FlatList, View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { useState, useCallback } from "react";
import React from "react";
import { useAuth } from "@/context/AuthContext";
import { signOutUser } from "@/api/authApi";
import { useFocusEffect } from "expo-router";
import { useMyChallengesQuery, useMyProgressQuery, useAllChallengesQuery } from "@/hooks/useChallengesQuery";
import ChallengeCard from "@/components/ChallengeCard";
import Spacer from "@/components/Spacer";
import SortButton from "@/components/SortButton";
import { Ionicons } from "@expo/vector-icons";
import { countPoints } from "@/utils/challengeUtils";

export default function ProfilePage() {
  const { user } = useAuth();

  // Sort state determines the order getMyChallenges returns challenges in
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Remote query: fetch only the challenges this user has created
  // useMyChallengesQuery is disabled until user.uid is available
  const {
    data: myChallenges,
    isLoading,
    isError,
    refetch: refetchChallenges,
  } = useMyChallengesQuery(user?.uid, sortOrder);

  const { data: progress, refetch: refetchProgress } = useMyProgressQuery(user?.uid);

  const { data: allChallenges, refetch: refetchAllChallenges } = useAllChallengesQuery();

  useFocusEffect(
    useCallback(() => {
      refetchChallenges();
      refetchProgress();
      refetchAllChallenges();
    }, [refetchChallenges, refetchProgress, refetchAllChallenges])
  );

  if (!user) return null;

  const initial = (user.displayName ?? user.email ?? "?").charAt(0).toUpperCase();
  const provider = user.providerData[0]?.providerId === "google.com" ? "Google" : "Email / Password";
  const points = countPoints(progress);

  // Same counting as on Home: no progress document means not started
  const statusOf = (challengeId: string) => progress?.[challengeId]?.status ?? "not_started";
  const completedCount = (allChallenges ?? []).filter((c) => statusOf(c.id) === "completed").length;
  const inProgressCount = (allChallenges ?? []).filter((c) => statusOf(c.id) === "in_progress").length;
  // Started = in progress + completed. Challenges with no progress are not counted.
  const startedCount = completedCount + inProgressCount;
  const progressPercent = startedCount ? (completedCount / startedCount) * 100 : 0;

  async function handleSignOut() {
    await signOutUser();
  }

  // Arrow function so TypeScript knows is non-null here.
  const ProfileHeader = () => {
    return (
      <View>
        <View className="overflow-hidden bg-emerald-800 px-6 pb-8 pt-8">

          <View className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-emerald-700/60" />
          <View className="absolute -bottom-20 -left-10 h-44 w-44 rounded-full bg-emerald-900/40" />

          {/* Avatar */}
          <View className="flex-row items-center">
            <View className="h-16 w-16 items-center justify-center rounded-full border-4 border-white/70 bg-white">
              <Text className="text-3xl font-extrabold text-emerald-800">{initial}</Text>
            </View>

            {/* Name and email */}
            <View className="ml-4 flex-1">
              <Text className="text-2xl font-extrabold leading-tight text-white" numberOfLines={1}>
                {user.displayName ?? "No name set"}
              </Text>
              <Text className="mt-0.5 text-sm text-emerald-100" numberOfLines={1}>
                {user.email}
              </Text>
            </View>
          </View>

          <View className="mt-6 rounded-md border border-white/15 bg-white/10 p-4">
            <View className="flex-row items-center">
              <View className="h-16 w-16 items-center justify-center rounded-md bg-amber-300/20">
                <Ionicons name="star" size={32} color="#FCD34D" />
              </View>
              <View className="ml-4 flex-1">
                <Text className="text-xs font-bold uppercase tracking-widest text-emerald-200">
                  Your points
                </Text>
                <Text className="text-5xl font-extrabold leading-tight text-white">{points}</Text>
              </View>
            </View>

            <View className="mt-4 flex-row items-center justify-between">
              <Text className="text-xs font-bold uppercase tracking-widest text-emerald-200">
                Progress
              </Text>
              <Text className="text-xs font-semibold text-emerald-100">
                {completedCount} of {startedCount} completed
              </Text>
            </View>
            <View className="mt-2 h-2 overflow-hidden rounded-full bg-white/15">
              <View
                className="h-full rounded-full bg-amber-300"
                style={{ width: `${progressPercent}%` }}
              />
            </View>

            <View className="mt-4 flex-row flex-wrap gap-2">
              <View className="flex-row items-center rounded-md bg-white/10 px-2.5 py-1.5">
                <View className="h-2 w-2 rounded-full bg-emerald-300" />
                <Text className="ml-1.5 text-sm font-extrabold text-white">{completedCount}</Text>
                <Text className="ml-1 text-xs font-semibold text-emerald-100">Completed</Text>
              </View>
              <View className="flex-row items-center rounded-md bg-white/10 px-2.5 py-1.5">
                <View className="h-2 w-2 rounded-full bg-amber-300" />
                <Text className="ml-1.5 text-sm font-extrabold text-white">{inProgressCount}</Text>
                <Text className="ml-1 text-xs font-semibold text-emerald-100">In progress</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Info card */}
        <View className="mx-4 mt-5 rounded-md border border-emerald-900/10 bg-white p-5 shadow-lg">
          <Text className="mb-3 text-xs font-bold uppercase tracking-widest text-stone-500">
            Account
          </Text>

          <View className="flex-row gap-3">
            <View className="flex-1 rounded-sm bg-emerald-50 p-4">
              <Ionicons
                name={provider === "Google" ? "logo-google" : "mail"}
                size={22}
                color="#065F46"
              />
              <Text className="mt-2 text-xs font-bold uppercase tracking-wider text-stone-500">
                Sign-in method
              </Text>
              <Text className="mt-0.5 text-sm font-semibold text-green-950">{provider}</Text>
            </View>

            <View className="flex-1 rounded-sm bg-amber-50 p-4">
              <Ionicons name="trail-sign" size={22} color="#B45309" />
              <Text className="mt-2 text-xs font-bold uppercase tracking-wider text-stone-500">
                Challenges Created
              </Text>
              <Text className="mt-0.5 text-3xl font-extrabold text-green-950">
                {myChallenges?.length ?? 0}
              </Text>
            </View>
          </View>

          {/* Sign out */}
          <TouchableOpacity
            className="mt-5 flex-row items-center justify-center rounded-md bg-red-700 py-3.5"
            onPress={handleSignOut}
          >
            <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
            <Text className="ml-2 text-base font-bold text-white">Sign Out</Text>
          </TouchableOpacity>
        </View>

        {/* My Challenges section heading + sort button */}
        <View className="mx-4 mb-3 mt-6 flex-row items-center justify-between">
          <View className="flex-row items-center">
            <Ionicons name="flame" size={18} color="#065F46" />
            <Text className="ml-1.5 text-xs font-bold uppercase tracking-widest text-stone-500">
              My Challenges {myChallenges !== undefined && `(${myChallenges.length})`}
            </Text>
          </View>
          <SortButton value={sortOrder} onChange={setSortOrder} />
        </View>
      </View>
    );
  };

  if (isLoading) {
    return (
      <View className="flex-1 bg-[#EEF2EA]">
        <ProfileHeader />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#065F46" />
          <Text className="mt-2 text-sm text-stone-500">Loading your challenges…</Text>
        </View>
      </View>
    );
  }

  if (isError) {
    return (
      <View className="flex-1 bg-[#EEF2EA]">
        <ProfileHeader />
        <View className="flex-1 items-center justify-center">
          <Text className="text-sm text-red-700">Could not load your challenges.</Text>
        </View>
      </View>
    );
  }

  return (
    <FlatList
      className="flex-1 bg-[#EEF2EA]"
      data={myChallenges ?? []}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={<ProfileHeader />}
      ListFooterComponent={() => <Spacer height={40} />}
      renderItem={({ item }) => (
        <ChallengeCard challenge={item} status={progress?.[item.id]?.status ?? "not_started"} />
      )}
      ListEmptyComponent={() => (
        <View className="mx-4 mt-2 items-center rounded-md border border-emerald-900/10 bg-white p-8">
          <View className="h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
            <Ionicons name="trail-sign" size={26} color="#065F46" />
          </View>
          <Text className="mt-3 text-base text-stone-600">You have not created any challenges yet.</Text>
        </View>
      )}
    />
  );
}