// The radius circles, status colours and tap handling are our own additions, with help from Claude (Anthropic).
import React, { useMemo } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { GoogleMap, useJsApiLoader, CircleF } from "@react-google-maps/api";
import {
    AllChallengesMapViewProps,
    findChallengeAtPoint,
    getRegionForChallenges,
    STATUS_COLOR,
} from "@/utils/mapUtils";

export default function AllChallengesMapView({
    challenges,
    statuses,
    selectedId,
    onSelect,
    style,
}: AllChallengesMapViewProps) {

    // Same loader id as ChallengeMapView, so the Google Maps script is only loaded once.
    const { isLoaded, loadError } = useJsApiLoader({
        id: "google-map-script",
        googleMapsApiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? "",
    });

    // Fit the map around every radius circle once it has loaded.
    const fitAll = (map: google.maps.Map) => {
        if (challenges.length === 0) return;
        const bounds = new google.maps.LatLngBounds();
        challenges.forEach((c) => {
            const circleBounds = new google.maps.Circle({
                center: { lat: c.location.latitude, lng: c.location.longitude },
                radius: c.challengeRadiusMeters,
            }).getBounds();
            if (circleBounds) bounds.union(circleBounds);
        });
        map.fitBounds(bounds);
    };

    // useMemo keeps the same center object between renders. Without it, every tap
    // creates a new object, and the map jumps back to the start position.
    // Hooks must be called before the early returns below.
    const center = useMemo(() => {
        const region = getRegionForChallenges(challenges);
        return { lat: region.latitude, lng: region.longitude };
    }, [challenges]);


    if (loadError) {
        return (
            <View className="flex-1 items-center justify-center p-6" style={style}>
                <Text className="text-center text-sm text-red-700">
                    Could not load Google Maps.
                </Text>
            </View>
        );
    }

    if (!isLoaded) {
        return (
            <View className="flex-1 items-center justify-center" style={style}>
                <ActivityIndicator size="large" color="#065F46" />
                <Text className="mt-2 text-sm text-stone-500">Loading map…</Text>
            </View>
        );
    }

    return (
        // GoogleMap fills this View with position absolute, so the height comes from the parent
        <View className="min-h-[300px] flex-1" style={style}>
            <GoogleMap
                // Remount when the list changes, so onLoad fits all circles again
                key={challenges.map((c) => c.id).join(",")}
                mapContainerStyle={mapContainerStyle}
                center={ center }
                zoom={12}
                onLoad={fitAll}
                // There are no pins to tap, so we check which circle the click landed in
                onClick={(e) => {
                    if (!e.latLng) return;
                    onSelect(findChallengeAtPoint(challenges, e.latLng.lat(), e.latLng.lng()));
                }}
            >
                {challenges.map((c) => {
                    const color = STATUS_COLOR[statuses[c.id] ?? "not_started"];
                    return (
                        // clickable false lets the click go through to the map above,
                        // where findChallengeAtPoint decides which circle was meant
                        <CircleF
                            key={c.id}
                            center={{ lat: c.location.latitude, lng: c.location.longitude }}
                            radius={c.challengeRadiusMeters}
                            options={{
                                strokeColor: color,
                                strokeWeight: c.id === selectedId ? 4 : 2,
                                fillColor: color,
                                fillOpacity: 0.2,
                                clickable: false,
                            }}
                        />
                    );
                })}
            </GoogleMap>
        </View>
    );
}

const mapContainerStyle = { position: "absolute" as const, top: 0, left: 0, right: 0, bottom: 0 };