import { useState, useCallback } from "react";
import {
    View,
    Text,
    ScrollView,
    ActivityIndicator,
    TouchableOpacity,
    Modal,
    StyleSheet,
} from "react-native";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import React from "react";
import { useAuth } from "@/context/AuthContext";
import { ChallengeData, NewChallengeData, ProgressData } from "@/utils/challengeData";
import { getChallengeById, updateChallenge, deleteChallenge } from "@/api/challengeApi";
import ChallengeForm from "@/components/ChallengeForm";
import { getProgress, startChallenge } from "@/api/progressApi";
import StatusBadge from "@/components/StatusBadge";
import Toast from "react-native-toast-message";
import { Ionicons } from "@expo/vector-icons";
import ChallengeMapView from "@/components/ChallengeMapView";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import CommentsSection from "@/components/CommentsSection";
import LikeButton from "@/components/LikeButton";

export default function ChallengeDetails() {

    // The file is named [id].tsx, so the id from the URL becomes a route parameter.
    // Home should pass it when a card is pressed: params: { id: challenge.id }
    const { id } = useLocalSearchParams<{ id: string; }>();
    const router = useRouter();
    const insets = useSafeAreaInsets();

    const { user } = useAuth();

    const [progress, setProgress] = useState<ProgressData | null>(null);

    // Challenge is initialized as null until it has been loaded form FireStore
    const [challenge, setChallenge] = useState<ChallengeData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Whether the edit form and the delete dialog are open
    const [editVisible, setEditVisible] = useState(false);
    const [deleteVisible, setDeleteVisible] = useState(false);

    // useFocusEffect runs every time the screen gets focus, also when we come back
    // from the Resolve screen. That way the status badge is updated after completing.
    useFocusEffect(
        useCallback(() => {

            async function load() {

                try {
                    // The screen does not talk to Firestore itself. It asks the api layer,
                    // so the screen only deals with data and UI
                    setChallenge(await getChallengeById(id))
                    setProgress(await getProgress(id));
                } catch (e: any) {
                    setError(e.message ?? "Could not load challenges.")
                } finally {
                    // Runs non dependently from success or failure, so the spinner stops
                    setLoading(false);
                }
            }
            load();
        }, [id])
    );

    //Update and delete functions

    async function handleEdit(changes: NewChallengeData) {
        try {
            await updateChallenge(id, changes);
            Toast.show({ type: "success", text1: "Challenge updated" });
            // Load again so the screen shows the saved values
            setChallenge(await getChallengeById(id));
        } catch (e: any) {
            Toast.show({ type: "error", text1: "Could not update the challenge", text2: e.message });
        }
    }


    async function handleDelete() {
        try {
            await deleteChallenge(id);
            setDeleteVisible(false);
            Toast.show({ type: "success", text1: "Challenge deleted" });
            // Since challenge no longer exists go back to the list of challenges
            router.back();
        } catch (e: any) {
            setDeleteVisible(false);
            Toast.show({ type: "error", text1: "Could not delete the challenge", text2: e.message });
        }
    }

    // Opens the Resolve screen. The first time, it also creates the progress
    // document so the challenge becomes "In progress"
    async function handleResolve() {
        try {
            if (!progress) {
                await startChallenge(id);
                setProgress(await getProgress(id));
                Toast.show({ type: "success", text1: "Challenge started" });
            }
            router.push({ pathname: "/challengeResolve/[id]", params: { id } });
        } catch (e: any) {
            Toast.show({ type: "error", text1: "Could not open the challenge", text2: e.message });
        }
    }

    // Early return for error handling, depending on th estate the screen will show on of these.

    // If its still loading spinner.
    if (loading) {
        return (
            <View className="flex-1 items-center justify-center bg-[#EEF2EA] p-5">
                <ActivityIndicator size="large" />
            </View>
        );
    }

    // If the loading failed or no challenge with the expected id exists, show a message
    if (error || !challenge) {

        return (
            <View className="flex-1 items-center justify-center bg-[#EEF2EA] p-5">
                <Text className="text-center text-[15px] text-red-700">
                    {error || "Challenge not found."}
                </Text>
            </View>
        );

    }


    // Check if author is th same signed in uder, as only them should be able
    // to see update delete
    const isOwner = user?.uid === challenge.authorId

    // This is if everything went through. We know that challenge is not null. 
    // We decided here to leave out both the questeion and the correct answer, as they belong
    // on another screen, perhaps a screen for reolving the challenge. The answer should not be shown to other users.
    return (
        // contentContainerClassName styles the inner container of the ScrollView.
        // No side padding here, so the green cover can reach the screen edges like a profile banner.
        <View className="flex-1 bg-[#EEF2EA]">
            <ScrollView
                className="flex-1"
                contentContainerClassName={progress?.status !== "completed" ? "pb-40 md:pb-12" : "pb-12"}
            >
                
                {/* Cover a big green banner, inspired by the cover photo on social media profiles.
                overflow-hidden cuts off the decorative circles at the edges of the banner. */}
                <View className="overflow-hidden bg-emerald-800 px-6 pb-8 pt-8">

                    {/* Decorative circles only. They have no onPress, so they do not block touches. */}
                    <View className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-emerald-700/60" />
                    <View className="absolute -bottom-20 -left-10 h-44 w-44 rounded-full bg-emerald-900/40" />

                    {/* Author row, like the avatar and name above a post */}
                    <View className="flex-row items-center">
                        <View className="h-12 w-12 items-center justify-center rounded-full border-2 border-white/70 bg-white">
                            {/* First letter of the author name as a simple avatar */}
                            <Text className="text-lg font-extrabold text-emerald-800">
                                {challenge.author?.charAt(0).toUpperCase()}
                            </Text>
                        </View>
                        <View className="ml-3">
                            <Text className="text-xs font-semibold uppercase tracking-widest text-emerald-200">
                                Challenge by
                            </Text>
                            <Text className="text-base font-bold text-white">{challenge.author}</Text>
                        </View>
                    </View>

                    <Text className="mt-7 text-4xl font-extrabold leading-tight text-white">
                        {challenge.title}
                    </Text>

                    {/* self-start keeps the badge as small as its text */}
                    <View className="mt-4 flex-row items-center gap-3 self-start">
                        <StatusBadge status={progress?.status ?? "not_started"} />
                        <LikeButton challengeId={challenge.id} />
                    </View>
                </View>

                <View className="mx-4 mt-5 rounded-md border border-emerald-900/10 bg-white p-5 shadow-lg">

                    <Text className="mb-2 text-xs font-bold uppercase tracking-widest text-stone-500">
                        About
                    </Text>
                    <Text className="text-base leading-6 text-green-950">{challenge.description}</Text>

                    {/* Two info tiles side by side, like the stats row on a Strava activity */}
                    <View className="mt-5 flex-row gap-3">
                        <View className="flex-1 rounded-sm bg-emerald-50 p-4">
                            <Ionicons name="location" size={22} color="#065F46" />
                            <Text className="mt-2 text-xs font-bold uppercase tracking-wider text-stone-500">
                                Target
                            </Text>
                            {/* Show the address if we have one, otherwise the raw coordinates */}
                            <Text className="mt-0.5 text-sm font-semibold text-green-950" numberOfLines={3}>
                                {challenge.location.address ??
                                    `${challenge.location.latitude}, ${challenge.location.longitude}`}
                            </Text>
                        </View>

                        <View className="flex-1 rounded-sm bg-amber-50 p-4">
                            <Ionicons name="radio-button-on" size={22} color="#B45309" />
                            <Text className="mt-2 text-xs font-bold uppercase tracking-wider text-stone-500">
                                Radius
                            </Text>
                            <Text className="mt-0.5 text-3xl font-extrabold text-green-950">
                                {challenge.challengeRadiusMeters}
                                <Text className="text-base font-semibold text-stone-500"> m</Text>
                            </Text>
                        </View>
                    </View>

                    {/* && renders the buttons only when isOwner is true.
                    They sit inside the card, so they read as actions for the information above them. */}
                    {isOwner && (
                        <View className="mt-5 flex-row gap-3">
                            <TouchableOpacity
                                className="flex-1 flex-row items-center justify-center rounded-full border-2 border-emerald-800 py-3"
                                onPress={() => setEditVisible(true)}
                            >
                                <Ionicons name="create-outline" size={18} color="#065F46" />
                                <Text className="ml-1.5 font-bold text-emerald-800">Edit</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                className="flex-1 flex-row items-center justify-center rounded-full bg-red-700 py-3"
                                onPress={() => setDeleteVisible(true)}
                            >
                                <Ionicons name="trash-outline" size={18} color="#FFFFFF" />
                                <Text className="ml-1.5 font-bold text-white">Delete</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                {/* On a wide screen (md) this is a row: map on the left, Ready card or trophy on the right,
                half each. On a phone it is a column, so they stack. */}
                <View className="mx-4 mt-5 gap-4 md:flex-row">

                    {/* Map card shows the target and the radius. It needs a fixed height,
                    because the map fills its parent. The map component is the lecturer
                    platform-file pattern from Session 12 (web and iOS versions). */}
                    <View className="h-72 overflow-hidden rounded-md border border-emerald-900/10 md:h-[28rem] md:flex-1">
                        <ChallengeMapView
                            location={challenge.location}
                            radiusMeters={challenge.challengeRadiusMeters}
                        />
                    </View>

                    {/* Shown instead of the Resolve bar when the challenge is done.
                    It uses the same status value, so no new logic is added. */}
                    {progress?.status === "completed" && (
                        <View className="flex-row items-center rounded-3xl bg-emerald-100 p-5 md:flex-1 md:justify-center">
                            <View className="h-12 w-12 items-center justify-center rounded-full bg-emerald-800">
                                <Ionicons name="trophy" size={22} color="#FFFFFF" />
                            </View>
                            <View className="ml-4 flex-1">
                                <Text className="text-lg font-extrabold text-green-950">Challenge completed</Text>
                                <Text className="text-sm text-stone-600">Nice work, this one is in the bag.</Text>
                            </View>
                        </View>
                    )}

                    {/* Wide screens only: the same content as the Resolve bar, as a card next to the map */}
                    {progress?.status !== "completed" && (
                        <View className="hidden justify-center rounded-md bg-green-950 p-6 md:flex md:flex-1">
                            <Text className="text-2xl font-extrabold text-white">Ready for it?</Text>
                            <View className="mt-5 gap-3">
                                <View className="flex-row items-center rounded-md border border-white/10 bg-emerald-900/60 px-4 py-3 shadow-lg shadow-black/40">
                                    <View className="h-9 w-9 items-center justify-center rounded-full border border-emerald-400 bg-emerald-800">
                                        <Ionicons name="navigate" size={18} color="#FFFFFF" />
                                    </View>
                                    <Text className="ml-3 text-base font-semibold text-emerald-50">Go there</Text>
                                </View>
                                <View className="flex-row items-center rounded-md border border-white/10 bg-emerald-900/60 px-4 py-3 shadow-lg shadow-black/40">
                                    <View className="h-9 w-9 items-center justify-center rounded-full border border-emerald-400 bg-emerald-800">
                                        <Ionicons name="camera" size={18} color="#FFFFFF" />
                                    </View>
                                    <Text className="ml-3 text-base font-semibold text-emerald-50">Snap it</Text>
                                </View>
                                <View className="flex-row items-center rounded-md border border-white/10 bg-emerald-900/60 px-4 py-3 shadow-lg shadow-black/40">
                                    <View className="h-9 w-9 items-center justify-center rounded-full border border-emerald-400 bg-emerald-800">
                                        <Ionicons name="help" size={18} color="#FFFFFF" />
                                    </View>
                                    <Text className="ml-3 text-base font-semibold text-emerald-50">Answer</Text>
                                </View>
                            </View>
                            <TouchableOpacity
                                className="mt-6 flex-row items-center justify-center rounded-md bg-emerald-400 px-4 py-3.5"
                                onPress={handleResolve}
                            >
                                <Text className="text-base font-extrabold text-green-950">Resolve</Text>
                                <Ionicons name="arrow-forward" size={18} color="#052E16" style={{ marginLeft: 6 }} />
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                {/* Comments sit below, full width */}
                <CommentsSection challengeId={challenge.id} />

                {/* The same form as the one used to create a challenge on Home.
                Passing initialData is what switches it into edit mode. */}
                <ChallengeForm
                    visible={editVisible}
                    authorName={challenge.author}
                    initialData={challenge}
                    onClose={() => setEditVisible(false)}
                    onSubmit={handleEdit}
                />

                {/* Confirm dialog before deleting. A Modal is used instead of Alert.alert
                because Alert.alert does not work well on web. */}
                <Modal
                    visible={deleteVisible}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setDeleteVisible(false)}
                >
                    <View className="flex-1 justify-center bg-black/40 p-8">
                        <View className="rounded-2xl bg-white p-5">
                            <Text className="mb-1.5 text-lg font-semibold text-green-950">
                                Delete challenge?
                            </Text>
                            <Text className="mb-4 text-[15px] text-stone-600">This cannot be undone.</Text>
                            <View className="flex-row gap-2.5">
                                <TouchableOpacity
                                    className="flex-1 items-center rounded-xl border border-emerald-800 p-3.5"
                                    onPress={() => setDeleteVisible(false)}
                                >
                                    <Text className="font-semibold text-emerald-800">Cancel</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    className="flex-1 items-center rounded-xl bg-red-700 p-3.5"
                                    onPress={handleDelete}
                                >
                                    <Text className="font-semibold text-white">Delete</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </Modal>
            </ScrollView>

            {/* The fixed bar is for phones only (md:hidden). On wide screens the card next to the map replaces it. */}
            {progress?.status !== "completed" && (
                <View
                    className="absolute bottom-0 left-0 right-0 border-t border-emerald-900/20 bg-green-950 px-4 pt-3 md:hidden"
                    style={{ paddingBottom: insets.bottom + 12 }}
                >
                    <View className="flex-row items-center">
                        <View className="mr-3 flex-1">
                            <Text className="text-base font-extrabold text-white">Ready for it?</Text>
                            <View className="mt-1.5 flex-row flex-wrap gap-3">
                                <View className="flex-row items-center">
                                    <View className="h-6 w-6 items-center justify-center rounded-full border border-emerald-400 bg-emerald-800">
                                        <Ionicons name="navigate" size={12} color="#FFFFFF" />
                                    </View>
                                    <Text className="ml-1 text-[11px] font-semibold text-emerald-100">Go there</Text>
                                </View>
                                <View className="flex-row items-center">
                                    <View className="h-6 w-6 items-center justify-center rounded-full border border-emerald-400 bg-emerald-800">
                                        <Ionicons name="camera" size={12} color="#FFFFFF" />
                                    </View>
                                    <Text className="ml-1 text-[11px] font-semibold text-emerald-100">Snap it</Text>
                                </View>
                                <View className="flex-row items-center">
                                    <View className="h-6 w-6 items-center justify-center rounded-full border border-emerald-400 bg-emerald-800">
                                        <Ionicons name="help" size={12} color="#FFFFFF" />
                                    </View>
                                    <Text className="ml-1 text-[11px] font-semibold text-emerald-100">Answer</Text>
                                </View>
                            </View>
                        </View>

                        <TouchableOpacity
                            className="flex-row items-center rounded-md bg-emerald-400 px-4 py-3"
                            onPress={handleResolve}
                        >
                            <Text className="text-base font-extrabold text-green-950">Resolve</Text>
                            <Ionicons name="arrow-forward" size={18} color="#052E16" style={{ marginLeft: 6 }} />
                        </TouchableOpacity>
                    </View>
                </View>
            )}
        </View>
    );
}