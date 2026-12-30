// Web implementation of ChallengeMapView using the Google Maps JavaScript API.
// Metro picks this file on web and ChallengeMapView.native.tsx on iOS,
// so the screens import "@/components/ChallengeMapView" without any platform checks.
// From the lecturer PostMapView (Session 12), with a radius circle added.
import React, { useCallback, useRef } from "react";
import { View, Text, ActivityIndicator, TouchableOpacity } from "react-native";
import { GoogleMap, useJsApiLoader, CircleF } from "@react-google-maps/api";
import { ChallengeMapViewProps } from "@/utils/mapUtils";

const MIN_ZOOM = 1;
const MAX_ZOOM = 20;

export default function ChallengeMapView({ location, radiusMeters, style }: ChallengeMapViewProps) {

    const { isLoaded, loadError } = useJsApiLoader({
        id: "google-map-script",
        googleMapsApiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? "",
    });

    const mapRef = useRef<google.maps.Map | null>(null);
    const center = { lat: location.latitude, lng: location.longitude };

    const onLoad = useCallback((map: google.maps.Map) => {
        mapRef.current = map;

        // Zoom so the whole radius circle fits on the map
        if (radiusMeters) {
            const bounds = new google.maps.Circle({ center, radius: radiusMeters }).getBounds();
            if (bounds) map.fitBounds(bounds);
        }


    }, [location.latitude, location.longitude, radiusMeters]);

    const onUnmount = useCallback(() => {
        mapRef.current = null;
    }, []);

    const zoom = (delta: number) => {
        const map = mapRef.current;
        if (!map) return;
        const currentZoom = map.getZoom() ?? 15;
        map.setZoom(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, currentZoom + delta)));
    };

    if (loadError) {
        return (
            <View className="flex-1 items-center justify-center p-6" style={style}>
                <Text className="text-center text-sm text-red-700">
                    Could not load Google Maps. Check that Maps JavaScript API is enabled
                    and that EXPO_PUBLIC_GOOGLE_MAPS_API_KEY is set.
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

    const mapContainerStyle = { position: "absolute" as const, top: 0, left: 0, right: 0, bottom: 0 };

    return (
        // GoogleMap fills this View with position absolute, so the height comes from the parent
        <View className="flex-1" style={style}>
            <GoogleMap mapContainerStyle={mapContainerStyle} center={center} zoom={15} onLoad={onLoad} onUnmount={onUnmount}>
                {radiusMeters ? (
                    <CircleF
                        center={center}
                        radius={radiusMeters}
                        options={{ strokeColor: "#065F46", strokeWeight: 2, fillColor: "#065F46", fillOpacity: 0.15 }}
                    />
                ) : null}
            </GoogleMap>

            <TouchableOpacity
                className="absolute right-2 top-2 h-8 w-8 items-center justify-center rounded-full bg-white shadow"
                onPress={() => zoom(1)}
            >
                <Text className="text-lg font-semibold text-stone-700">+</Text>
            </TouchableOpacity>
            <TouchableOpacity
                className="absolute right-2 top-12 h-8 w-8 items-center justify-center rounded-full bg-white shadow"
                onPress={() => zoom(-1)}
            >
                <Text className="text-lg font-semibold text-stone-700">−</Text>
            </TouchableOpacity>
        </View>
    );

}