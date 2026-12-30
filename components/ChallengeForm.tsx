import { useState, useEffect } from "react";
import {
    Modal,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    ActivityIndicator,
} from "react-native";
import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { ChallengeData, NewChallengeData, ChallengeLocation } from "@/utils/challengeData";
import { getCurrentLocation, getMockLocation } from "@/utils/locationUtils";

// Props, data that the parent passes
type ChallengeFormProps = {
    visible: boolean;
    authorName: string;
    initialData?: ChallengeData // Either you can edit existing data or make new if there is no data
    onClose: () => void;
    onSubmit: (challenge: NewChallengeData) => void;
};


export default function ChallengeForm({
    visible,
    authorName,
    initialData,
    onClose,
    onSubmit,
}: ChallengeFormProps) {
    //States for form
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [question, setQuestion] = useState("");
    const [correctAnswer, setCorrectAnswer] = useState("");
    const [radius, setRadius] = useState("50");

    // One error message per field, empty string = no error
    const [titleError, setTitleError] = useState("");
    const [descriptionError, setDescriptionError] = useState("");
    const [questionError, setQuestionError] = useState("");
    const [answerError, setAnswerError] = useState("");
    const [radiusError, setRadiusError] = useState("");
    const [locationError, setLocationError] = useState("");

    // States for locaiton
    const [location, setLocation] = useState<ChallengeLocation | undefined>(undefined);
    const [locationLoading, setLocationLoading] = useState(false);
    const [showMockInput, setShowMockInput] = useState(false);
    const [mockLat, setMockLat] = useState("");
    const [mockLng, setMockLng] = useState("");

    const isEditMode = !!initialData;

    // When the modal open, if its in edit mode fill the data else start empty
    useEffect(() => {

        if (!visible) return;
        if (initialData) {
            setTitle(initialData.title)
            setDescription(initialData.description)
            setQuestion(initialData.question)
            setCorrectAnswer(initialData.correctAnswer)
            setRadius(String(initialData.challengeRadiusMeters)) //Have to convert since inputs hold text
            setLocation(initialData.location)
            clearAllErrors();
            setShowMockInput(false);
        } else {
            resetForm()
        }
    }, [visible, initialData?.id])

    //Field handlers will update the value and clear that field's error

    function handleTitleChange(text: string) {
        setTitle(text);
        if (titleError) setTitleError("");
    }

    function handleDescriptionChange(text: string) {
        setDescription(text);
        if (descriptionError) setDescriptionError("");
    }

    function handleQuestionChange(text: string) {
        setQuestion(text);
        if (questionError) setQuestionError("");
    }

    function handleAnswerChange(text: string) {
        setCorrectAnswer(text);
        if (answerError) setAnswerError("");
    }

    function handleRadiusChange(text: string) {
        setRadius(text);
        if (radiusError) setRadiusError("");
    }

    async function handleUseCurrentLocation() {
        setLocationError("")
        setLocationLoading(true);
        try {
            setLocation(await getCurrentLocation());
        } catch (e: any) {
            setLocationError(e.message ?? "Could not get your location.");
        } finally {
            // Finally comes in handy as it runs both in try and catch, success and failure.
            setLocationLoading(false);
        }

    }

    //If the coordinates are typed in no permissions or GPS is needed so it works well on sims
    //Tgis function validates ranges from -90...90, -180..180 and throws bad input
    async function handleSubmitMockLocation() {
        setLocationError("")
        setLocationLoading(true);
        try {
            setLocation(await getMockLocation(parseFloat(mockLat), parseFloat(mockLng)));
            setShowMockInput(false);
            setMockLat("");
            setMockLng("");
        } catch (e: any) {
            setLocationError(e.message ?? "Could not use those coordinates.");
        } finally {
            setLocationLoading(false);
        }
    }

    function handleCancelMockInput() {
        setShowMockInput(false);
        setMockLat("");
        setMockLng("");
        setLocationError("");
    }

    function handleRemoveLocation() {
        setLocation(undefined);
        setLocationError("");
    }

    function handleSubmit() {
        // Check every field so the user sees all problems at once
        let valid = true;

        if (!title.trim()) {
            setTitleError("Title is required.");
            valid = false;
        }
        if (!description.trim()) {
            setDescriptionError("Description is required.");
            valid = false;
        }
        if (!question.trim()) {
            setQuestionError("Question is required.");
            valid = false;
        }
        if (!correctAnswer.trim()) {
            setAnswerError("Correct answer is required.");
            valid = false;
        }

        //ChallengeRadiu is actually a number so convert input from string to number
        const radiusNumber = Number(radius);
        if (radius.trim() === "" || isNaN(radiusNumber) || radiusNumber <= 0) {
            setRadiusError("Radius must be a number greater than 0.");
            valid = false;
        }

        if (!location) {
            setLocationError("Choose a target location.");
            valid = false;
        }

        //!location also narrows the type, so location is defined below
        if (!valid || !location) return;

        const challenge: NewChallengeData = {
            title: title.trim(),
            description: description.trim(),
            question: question.trim(),
            correctAnswer: correctAnswer.trim(),
            location,
            challengeRadiusMeters: radiusNumber,
            author: authorName || "Anonymous",

        }

        onSubmit(challenge);
        resetForm();
        onClose();
    }

    function handleClose() {
        resetForm();
        onClose();
    }

    function clearAllErrors() {
        setTitleError("");
        setDescriptionError("");
        setQuestionError("");
        setAnswerError("");
        setRadiusError("");
        setLocationError("");
    }

    function resetForm() {
        setTitle("");
        setDescription("");
        setQuestion("");
        setCorrectAnswer("");
        setRadius("50");
        clearAllErrors();
        setLocation(undefined);
        setShowMockInput(false);
        setMockLat("");
        setMockLng("");
    }


    // Check for if app runs on web, is consistently used for the nativewind to show different design browser and for simulator
    const isWeb = Platform.OS === "web";

    const inputClass =
        "rounded-md border bg-white px-4 py-3 text-base text-green-950";
    const labelClass =
        "mb-1.5 text-xs font-bold uppercase tracking-widest text-stone-500";

    return (
        <Modal
            visible={visible}
            animationType={isWeb ? "fade" : "slide"}
            presentationStyle={isWeb ? undefined : "pageSheet"}
            transparent={isWeb}
            onRequestClose={handleClose}
        >
            <View className={isWeb ? "flex-1 items-center justify-center bg-black/40 p-6" : "flex-1 bg-[#EEF2EA]"}>
                <View
                    className={
                        isWeb
                            ? "h-[90%] max-h-[900px] w-full max-w-xl overflow-hidden rounded-md bg-[#EEF2EA] shadow-lg"
                            : "flex-1 bg-[#EEF2EA]"
                    }
                >   {/* KeyBoardAvodingView has been taken from the lecture slides but also with the help of Claude to figure out how to work properly */}
                    <KeyboardAvoidingView
                        className="flex-1"
                        behavior={Platform.OS === "ios" ? "padding" : "height"}
                    >
                        <View className={`overflow-hidden bg-emerald-800 px-6 pb-6 ${isWeb ? "pt-4" : "pt-3"}`}>
                            <View className="absolute -right-12 -top-16 h-44 w-44 rounded-full bg-emerald-700/60" />

                            {!isWeb && (
                                <View className="mb-3 h-1.5 w-10 self-center rounded-full bg-white/40" />
                            )}

                            <View className="flex-row items-center justify-between">
                                <TouchableOpacity onPress={handleClose} className="py-2">
                                    <Text className="text-base font-semibold text-emerald-100">Cancel</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={handleSubmit}
                                    className="rounded-md bg-emerald-400 px-5 py-2.5"
                                >
                                    <Text className="text-base font-extrabold text-green-950">
                                        {isEditMode ? "Save" : "Create"}
                                    </Text>
                                </TouchableOpacity>
                            </View>

                            <Text className="mt-4 text-3xl font-extrabold text-white">
                                {isEditMode ? "Edit Challenge" : "New Challenge"}
                            </Text>
                        </View>

                        <ScrollView
                            className="flex-1"
                            contentContainerClassName="p-5 pb-12"
                            keyboardShouldPersistTaps="handled"
                        >
                            <View className="rounded-md border border-emerald-900/10 bg-white p-5">
                                <Text className="mb-4 text-xs font-bold uppercase tracking-widest text-emerald-800">
                                    The challenge
                                </Text>

                                <View className="mb-5">
                                    <Text className={labelClass}>Title *</Text>
                                    <TextInput
                                        className={`${inputClass} ${titleError ? "border-red-600" : "border-stone-300"}`}
                                        placeholder="Name of the challenge"
                                        placeholderTextColor="#A8A29E"
                                        value={title}
                                        onChangeText={handleTitleChange}
                                        autoFocus={!isEditMode}
                                    />
                                    {titleError ? <Text className="mt-1 text-sm text-red-600">{titleError}</Text> : null}
                                </View>

                                <View className="mb-5">
                                    <Text className={labelClass}>Description *</Text>
                                    <TextInput
                                        className={`${inputClass} min-h-[100px] ${descriptionError ? "border-red-600" : "border-stone-300"}`}
                                        style={{ textAlignVertical: "top" }}
                                        placeholder="What should the user do?"
                                        placeholderTextColor="#A8A29E"
                                        value={description}
                                        onChangeText={handleDescriptionChange}
                                        multiline
                                        numberOfLines={4}
                                    />
                                    {descriptionError ? (
                                        <Text className="mt-1 text-sm text-red-600">{descriptionError}</Text>
                                    ) : null}
                                </View>

                                <View className="mb-5">
                                    <Text className={labelClass}>Question *</Text>
                                    <TextInput
                                        className={`${inputClass} ${questionError ? "border-red-600" : "border-stone-300"}`}
                                        placeholder="Question the user must answer"
                                        placeholderTextColor="#A8A29E"
                                        value={question}
                                        onChangeText={handleQuestionChange}
                                    />
                                    {questionError ? <Text className="mt-1 text-sm text-red-600">{questionError}</Text> : null}
                                </View>

                                <View>
                                    <Text className={labelClass}>Correct answer *</Text>
                                    <TextInput
                                        className={`${inputClass} ${answerError ? "border-red-600" : "border-stone-300"}`}
                                        placeholder="The expected answer"
                                        placeholderTextColor="#A8A29E"
                                        value={correctAnswer}
                                        onChangeText={handleAnswerChange}
                                        autoCapitalize="none"
                                    />
                                    {answerError ? <Text className="mt-1 text-sm text-red-600">{answerError}</Text> : null}
                                </View>
                            </View>

                            <View className="mt-5 rounded-md border border-emerald-900/10 bg-white p-5">
                                <Text className="mb-4 text-xs font-bold uppercase tracking-widest text-emerald-800">
                                    Where
                                </Text>

                                <View className="mb-5">
                                    <Text className={labelClass}>Radius (meters) *</Text>
                                    <TextInput
                                        className={`${inputClass} ${radiusError ? "border-red-600" : "border-stone-300"}`}
                                        placeholder="50"
                                        placeholderTextColor="#A8A29E"
                                        value={radius}
                                        onChangeText={handleRadiusChange}
                                        keyboardType="numeric"
                                    />
                                    {radiusError ? <Text className="mt-1 text-sm text-red-600">{radiusError}</Text> : null}
                                </View>

                                <Text className={labelClass}>Target location *</Text>
                                {location ? (
                                    <View className="flex-row items-center rounded-md border border-emerald-800/20 bg-emerald-50 p-4">
                                        <Ionicons name="location" size={20} color="#065F46" />
                                        <Text className="ml-2 flex-1 text-sm font-semibold text-green-950">
                                            {location.address ?? `${location.latitude}, ${location.longitude}`}
                                        </Text>
                                        <TouchableOpacity onPress={handleRemoveLocation} className="ml-3">
                                            <Text className="text-sm font-bold text-red-700">Remove</Text>
                                        </TouchableOpacity>
                                    </View>
                                ) : showMockInput ? (
                                    <View>
                                        <View className="flex-row gap-3">
                                            <TextInput
                                                className={`${inputClass} flex-1 border-stone-300`}
                                                placeholder="Latitude (-90 to 90)"
                                                placeholderTextColor="#A8A29E"
                                                value={mockLat}
                                                onChangeText={setMockLat}
                                                keyboardType={Platform.OS === "ios" ? "numbers-and-punctuation" : "default"}
                                            />
                                            <TextInput
                                                className={`${inputClass} flex-1 border-stone-300`}
                                                placeholder="Longitude (-180 to 180)"
                                                placeholderTextColor="#A8A29E"
                                                value={mockLng}
                                                onChangeText={setMockLng}
                                                keyboardType={Platform.OS === "ios" ? "numbers-and-punctuation" : "default"}
                                            />
                                        </View>
                                        <View className="mt-3 flex-row gap-3">
                                            <TouchableOpacity
                                                className="flex-1 items-center rounded-md border border-stone-300 bg-white py-3"
                                                onPress={handleCancelMockInput}
                                                disabled={locationLoading}
                                            >
                                                <Text className="font-bold text-stone-600">Cancel</Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                className="flex-1 items-center rounded-md bg-emerald-800 py-3"
                                                onPress={handleSubmitMockLocation}
                                                disabled={locationLoading}
                                            >
                                                {locationLoading ? (
                                                    <ActivityIndicator size="small" color="#FFFFFF" />
                                                ) : (
                                                    <Text className="font-bold text-white">Set location</Text>
                                                )}
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                ) : (
                                    <View className="flex-row gap-3">
                                        <TouchableOpacity
                                            className="flex-1 flex-row items-center justify-center rounded-md border-2 border-emerald-800 bg-white py-3"
                                            onPress={handleUseCurrentLocation}
                                            disabled={locationLoading}
                                        >
                                            {locationLoading ? (
                                                <ActivityIndicator size="small" color="#065F46" />
                                            ) : (
                                                <>
                                                    <Ionicons name="navigate" size={16} color="#065F46" />
                                                    <Text className="ml-1.5 font-bold text-emerald-800">Use my location</Text>
                                                </>
                                            )}
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            className="flex-1 flex-row items-center justify-center rounded-md border-2 border-emerald-800 bg-white py-3"
                                            onPress={() => setShowMockInput(true)}
                                            disabled={locationLoading}
                                        >
                                            <Ionicons name="create-outline" size={16} color="#065F46" />
                                            <Text className="ml-1.5 font-bold text-emerald-800">Enter coordinates</Text>
                                        </TouchableOpacity>
                                    </View>
                                )}
                                {locationError ? <Text className="mt-1 text-sm text-red-600">{locationError}</Text> : null}
                            </View>

                            <View className="mt-5 flex-row items-center rounded-md border border-emerald-900/10 bg-white p-4">
                                <View className="h-10 w-10 items-center justify-center rounded-full bg-emerald-800">
                                    <Text className="text-base font-extrabold text-white">
                                        {(authorName || "Anonymous").charAt(0).toUpperCase()}
                                    </Text>
                                </View>
                                <View className="ml-3 flex-1">
                                    <Text className="text-xs font-bold uppercase tracking-widest text-stone-500">Author</Text>
                                    <Text className="text-base font-semibold text-green-950">{authorName || "Anonymous"}</Text>
                                </View>
                                {!isEditMode && <Text className="text-xs text-stone-500">from your account</Text>}
                            </View>
                        </ScrollView>
                    </KeyboardAvoidingView>
                </View>
            </View>
        </Modal>
    );
}