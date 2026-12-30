import { useState, useEffect } from "react";
import {
    View,
    Text,
    TextInput,
    ScrollView,
    ActivityIndicator,
    TouchableOpacity,
} from "react-native";
import React from "react";
import Toast from "react-native-toast-message";
import { ChallengeData } from "@/utils/challengeData";
import { getChallengeById } from "@/api/challengeApi";
import { isAnswerCorrect } from "@/utils/challengeUtils";
import LocationCheck from "@/components/LocationCheck";
import ImageSelector from "@/components/ImageSelector";
import { useLocalSearchParams, useRouter } from "expo-router";
import { completeChallenge } from "@/api/progressApi";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ChallengeResolve() {

    // The id comes from the URL, same as on the details screen
    const { id } = useLocalSearchParams<{ id: string }>();

    // States
    const [challenge, setChallenge] = useState<ChallengeData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [answer, setAnswer] = useState("");
    const [answerError, setAnswerError] = useState("");
    const [answerOk, setAnswerOk] = useState(false);
    const [locationOk, setLocationOk] = useState(false);

    // Local image uris chosen by the user. They are uploaded to Firebase Storage
    // when the challenge is completed, the same way as in Session 7.
    const [images, setImages] = useState<string[]>([]);
    // The photo requirement is met as soon as at least one photo is chosen
    const photoOk = images.length > 0;

    const router = useRouter();
    const insets = useSafeAreaInsets();
    const [completing, setCompleting] = useState(false);

    // The challenge is completed only when all three requirements are fulfilled
    const allOk = locationOk && photoOk && answerOk;

    useEffect(() => {

        async function load() {
            try {
                setChallenge(await getChallengeById(id));
            } catch (e: any) {
                setError(e.message ?? "Could not load the challenge.")
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [id]);

    function handleAnswerChange(text: string) {

        setAnswer(text);
        setAnswerError("");
        //If user edits a correct answer it should be checked again
        setAnswerOk(false);

    }

    function handleCheckAnswer() {

        if (!challenge) return;

        if (!answer.trim()) {
            setAnswerError("Write an answer first.")
            return
        }

        if (isAnswerCorrect(answer, challenge.correctAnswer)) {
            setAnswerOk(true);
            Toast.show({ type: "success", text1: "Correct answer" })
        } else {
            setAnswerOk(false);
            Toast.show({ type: "error", text1: "Wrong answer", text2: "Try again." });
        }
    }

    async function handleComplete() {

        if (!challenge || !allOk || completing) return;

        setCompleting(true);

        try{
            Toast.show({ type: "info", text1: "Uploading your photo..." });
            await completeChallenge(challenge.id, answer.trim(), images);
            Toast.show({ type: "success", text1: "Challenge completed!" });
            // Back to the details screen
            router.back()
        } catch (e: any){
            Toast.show({
                type: "error",
                text1: "Could not complete the challenge",
                text2: e.message ?? "Check your connection.",
            });
        } finally {
            setCompleting(false);
        }
    }

    if (loading) {
        return (
            <View className="flex-1 items-center justify-center bg-[#EEF2EA] p-5">
                <ActivityIndicator size="large" color="#065F46" />
            </View>
        );
    }

    if (error || !challenge) {
        return (
            <View className="flex-1 items-center justify-center bg-[#EEF2EA] p-5">
                <Text className="text-center text-[15px] text-red-700">
                    {error || "Challenge not found."}
                </Text>
            </View>
        );
    }

    const doneCount = [locationOk, photoOk, answerOk].filter(Boolean).length;

    return (
        <View className="flex-1 bg-[#EEF2EA]">
            <ScrollView className="flex-1" contentContainerClassName="pb-36">

                <View className="overflow-hidden bg-emerald-800 px-6 pb-7 pt-7">
                    <View className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-emerald-700/60" />
                    <View className="absolute -bottom-20 -left-10 h-44 w-44 rounded-full bg-emerald-900/40" />

                    <Text className="text-xs font-semibold uppercase tracking-widest text-emerald-200">
                        Resolve challenge
                    </Text>
                    <Text className="mt-1 text-3xl font-extrabold leading-tight text-white">{challenge.title}</Text>

                    <View className="mt-5 flex-row items-center justify-between">
                        <Text className="text-xs font-bold uppercase tracking-widest text-emerald-200">
                            Requirements
                        </Text>
                        <Text className="text-xs font-semibold text-emerald-100">{doneCount} of 3 done</Text>
                    </View>
                    <View className="mt-2 h-2 overflow-hidden rounded-full bg-white/15">
                        <View
                            className="h-full rounded-full bg-amber-300"
                            style={{ width: `${(doneCount / 3) * 100}%` }}
                        />
                    </View>

                    <View className="mt-4 flex-row gap-2">
                        <RequirementChip done={locationOk} icon="navigate" label="Location" />
                        <RequirementChip done={photoOk} icon="camera" label="Photo" />
                        <RequirementChip done={answerOk} icon="help" label="Answer" />
                    </View>
                </View>

                {/* The location check is its own component. It tells this screen if the user
                    is inside the radius through onResult, and we keep the result in locationOk */}
                <SectionCard step={1} title="Be at the location" done={locationOk}>
                    <LocationCheck challenge={challenge} onResult={setLocationOk} />
                </SectionCard>

                {/* Photo requirement: ImageSelector is the lecturer's component from Session 7 */}
                <SectionCard step={2} title="Add a photo" done={photoOk}>
                    <ImageSelector images={images} onChange={setImages} />
                </SectionCard>

                <SectionCard step={3} title="Answer the question" done={answerOk}>
                    <Text className="mb-3 text-lg font-semibold text-green-950">{challenge.question}</Text>

                    <TextInput
                        className={`rounded-md border px-4 py-3 text-base text-green-950 ${
                            answerOk
                                ? "border-emerald-700 bg-emerald-50"
                                : answerError
                                ? "border-red-600 bg-white"
                                : "border-stone-300 bg-white"
                        }`}
                        placeholder="Your answer"
                        placeholderTextColor="#A8A29E"
                        value={answer}
                        onChangeText={handleAnswerChange}
                        autoCapitalize="none"
                        editable={!answerOk}
                    />
                    {answerError ? (
                        <Text className="mt-1 text-sm text-red-600">{answerError}</Text>
                    ) : null}

                    {!answerOk && (
                        <TouchableOpacity
                            className="mt-3 flex-row items-center justify-center self-start rounded-md border-2 border-emerald-800 bg-white px-5 py-2.5"
                            onPress={handleCheckAnswer}
                        >
                            <Ionicons name="checkmark" size={18} color="#065F46" />
                            <Text className="ml-1.5 font-bold text-emerald-800">Check answer</Text>
                        </TouchableOpacity>
                    )}

                    {answerOk && (
                        <View className="mt-3 flex-row items-center">
                            <Ionicons name="checkmark-circle" size={18} color="#047857" />
                            <Text className="ml-1.5 text-sm font-semibold text-emerald-800">Correct answer</Text>
                        </View>
                    )}
                </SectionCard>
            </ScrollView>

            {/* Grey until all three requirements are fulfilled */}
            <View
                className="absolute bottom-0 left-0 right-0 border-t border-emerald-900/20 bg-green-950 px-4 pt-3"
                style={{ paddingBottom: insets.bottom + 12 }}
            >
                <View className="flex-row items-center">
                    <View className="mr-3 flex-1">
                        <Text className="text-base font-extrabold text-white">
                            {allOk ? "All done!" : "Almost there"}
                        </Text>
                        <Text className="text-xs text-emerald-100/80">
                            {allOk ? "Complete it to earn your points." : `${3 - doneCount} requirement${3 - doneCount === 1 ? "" : "s"} left`}
                        </Text>
                    </View>
                    <TouchableOpacity
                        className={`flex-row items-center rounded-md px-5 py-3 ${allOk && !completing ? "bg-emerald-400" : "bg-white/15"}`}
                        onPress={handleComplete}
                        disabled={!allOk || completing}
                    >
                        {completing ? (
                            <ActivityIndicator color="#052E16" />
                        ) : (
                            <>
                                <Text className={`text-base font-extrabold ${allOk ? "text-green-950" : "text-white/50"}`}>
                                    Complete
                                </Text>
                                <Ionicons
                                    name="trophy"
                                    size={18}
                                    color={allOk ? "#052E16" : "rgba(255,255,255,0.5)"}
                                    style={{ marginLeft: 6 }}
                                />
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

// A small status chip for one of the three requirements (location, photo, answer).
// It has two looks: green with a check mark when the requirement is fulfilled ("done"),
// and a transparent white look with the requirement's own icon when it is not.
// The props are typed inline, so the component is only used in this file.
function RequirementChip({ done, icon, label }: { done: boolean; icon: any; label: string }) {
    return (
        // flex-1 makes all chips the same width when they sit in a row.
        // The class name is built with a template string, so the colour depends on "done".
        <View className={`flex-1 flex-row items-center justify-center rounded-md px-2 py-2 ${done ? "bg-emerald-400" : "bg-white/10"}`}>
            {/* Check mark when done, otherwise the icon we got as a prop */}
            <Ionicons name={done ? "checkmark-circle" : icon} size={16} color={done ? "#052E16" : "#FFFFFF"} />
            <Text className={`ml-1.5 text-xs font-bold ${done ? "text-green-950" : "text-white"}`}>{label}</Text>
        </View>
    );
}

// A white card that wraps one step of the Resolve screen that has location, photo, answer
// The parent decides if the step is done. The card only shows it: a green border, a check mark instead of the step number, and a "Done" label
// children is whatever the parent puts inside the card, so the same card is reused for all steps
function SectionCard({
    step,
    title,
    done,
    children,
}: {
    step: number;
    title: string;
    done: boolean;
    children: React.ReactNode;
}) {
    return (
        <View
            className={`mx-4 mt-5 rounded-md border bg-white p-5 shadow-lg ${done ? "border-emerald-700" : "border-emerald-900/10"}`}
        >
            {/* Header row: round badge with the step number (or a check mark), the title and the Done label */}
            <View className="mb-4 flex-row items-center">
                <View className={`h-8 w-8 items-center justify-center rounded-full ${done ? "bg-emerald-700" : "bg-emerald-50"}`}>
                    {done ? (
                        <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                    ) : (
                        <Text className="text-sm font-extrabold text-emerald-800">{step}</Text>
                    )}
                </View>
                {/* flex-1 lets the title take the free space, so "Done" is pushed to the right edge */}
                <Text className="ml-3 flex-1 text-lg font-extrabold text-green-950">{title}</Text>
                {done && (
                    <Text className="text-xs font-bold uppercase tracking-widest text-emerald-700">Done</Text>
                )}
            </View>
            {/* The content of the step, for example the location check or the image selector */}
            {children}
        </View>
    );
}