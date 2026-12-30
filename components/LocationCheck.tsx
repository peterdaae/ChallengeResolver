import React, { useState } from "react";
import { View, Text, TextInput, Switch, TouchableOpacity, ActivityIndicator } from "react-native";
import { Picker } from "@react-native-picker/picker";
import Toast from "react-native-toast-message";
import { ChallengeData } from "@/utils/challengeData";
import { getCurrentLocation, getMockLocation } from "@/utils/locationUtils";
import { distanceInMeters } from "@/utils/challengeUtils";


// The Resolve screen passes the challenge and gets the result back through onResult.
// The state pattern (loading, error, mock input) follows PostForm from Session 11.
type LocationCheckProps = {

    challenge: ChallengeData;
    onResult: (ok: boolean) => void;

}

// The three choices in the Mock Location dropdown
type MockPreset = "inside" | "outside" | "custom";


export default function LocationCheck({ challenge, onResult }: LocationCheckProps) {


    const [useMock, setUseMock] = useState(false);
    const [preset, setPreset] = useState<MockPreset>("inside");
    const [mockLat, setMockLat] = useState("");
    const [mockLng, setMockLng] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [distance, setDistance] = useState<number | null>(null);
    const [verified, setVerified] = useState(false);

    function resetResult() {

        setDistance(null);
        setVerified(false);
        setError("");
        onResult(false);
    }

    function handleToggleMock(value: boolean) {

        setUseMock(value);
        resetResult();

    }

    function handlePresetChange(value: MockPreset) {
        setPreset(value);
        resetResult();
    }

    function handleMockLatChange(text: string) {
        setMockLat(text);
        resetResult();
    }

    function handleMockLngChange(text: string) {
        setMockLng(text);
        resetResult();
    }

    async function handleCheckLocation() {

        setError("");
        setLoading(true);
        try {
            let position: { latitude: number; longitude: number };

            if (!useMock) {
                // Real GPS, same function as in Session 11
                position = await getCurrentLocation();
            } else if (preset === "custom") {
                // Typed coordinates, same function as in Session 11
                position = await getMockLocation(parseFloat(mockLat), parseFloat(mockLng));
            } else if (preset === "inside") {
                // The target itself is always inside the radius
                position = challenge.location;
            } else {
                // One degree of latitude is about 111 km, so this is far outside any radius
                position = {
                    latitude: challenge.location.latitude + 1,
                    longitude: challenge.location.longitude,
                };
            }

            const meters = Math.round(
                distanceInMeters(
                    position.latitude,
                    position.longitude,
                    challenge.location.latitude,
                    challenge.location.longitude
                )
            )

            const ok = meters <= challenge.challengeRadiusMeters;

            setDistance(meters);
            setVerified(ok);
            onResult(ok);

            if (ok) {
                Toast.show({ type: "success", text1: "Location verified", text2: `${meters} m from the target` });
            } else {
                Toast.show({ type: "error", text1: "Too far away", text2: `${meters} m from the target` });
            }
        } catch (e: any) {

            setError(e.message ?? "Could not check your location");

        } finally {
            setLoading(false);
        }
    }

    return (
        <View className="rounded-2xl border border-emerald-900/15 bg-white p-4">
            <Text className="text-base font-semibold text-green-950">Location</Text>
            <Text className="mt-1 text-sm text-stone-600">
                Be within {challenge.challengeRadiusMeters} m of the target.
            </Text>

            {/* Mock Location switch (exam requirement 4) */}
            <View className="mt-3 flex-row items-center justify-between">
                <Text className="text-sm text-green-950">Use mock location</Text>
                <Switch value={useMock} onValueChange={handleToggleMock} />
            </View>

            {useMock && (
                <View className="mt-2">
                    <View className="rounded-xl border border-emerald-900/15">
                        <Picker selectedValue={preset} onValueChange={handlePresetChange}>
                            <Picker.Item label="Inside the radius" value="inside" />
                            <Picker.Item label="Outside the radius" value="outside" />
                            <Picker.Item label="Custom coordinates" value="custom" />
                        </Picker>
                    </View>

                    {preset === "custom" && (
                        <View className="mt-2 flex-row gap-2">
                            <TextInput
                                className="flex-1 rounded-xl border border-emerald-900/15 px-3 py-2"
                                placeholder="Latitude"
                                keyboardType="numeric"
                                value={mockLat}
                                onChangeText={handleMockLatChange}
                            />
                            <TextInput
                                className="flex-1 rounded-xl border border-emerald-900/15 px-3 py-2"
                                placeholder="Longitude"
                                keyboardType="numeric"
                                value={mockLng}
                                onChangeText={handleMockLngChange}
                            />
                        </View>
                    )}
                </View>
            )}

            {error !== "" && <Text className="mt-2 text-sm text-red-700">{error}</Text>}

            <TouchableOpacity
                className="mt-3 items-center rounded-xl bg-emerald-800 py-3"
                onPress={handleCheckLocation}
                disabled={loading}
            >
                {loading ? (
                    <ActivityIndicator color="white" />
                ) : (
                    <Text className="font-semibold text-white">Check location</Text>
                )}
            </TouchableOpacity>

            {distance !== null && (
                <Text className={`mt-2 text-sm ${verified ? "text-emerald-800" : "text-red-700"}`}>
                    {verified ? "Verified" : "Not verified"} · {distance} m from the target
                </Text>
            )}
        </View>
    );

}

