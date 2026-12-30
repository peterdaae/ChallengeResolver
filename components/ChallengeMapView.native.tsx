// Loaded on iOS only. No provider is set, so iOS uses Apple Maps and needs no API key.
// From the lecturer PostMapView.native (Session 12), with a radius circle added.
import React, { useRef, useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import MapView, {Circle } from "react-native-maps";
import { ChallengeMapViewProps } from "@/utils/mapUtils";

// Smaller delta = more zoomed in. Each button press halves or doubles the delta.
const MIN_DELTA = 0.002;
const MAX_DELTA = 40;


export default function ChallengeMapView({ location, radiusMeters, zoomDelta = 0.01, style }: ChallengeMapViewProps) {

    const mapRef = useRef<MapView>(null);

    //Start zoomed so the whole radius fits. Onde degree of latitude would 
    // be around 110000 meters.
    const startDelta = radiusMeters ? Math.max((radiusMeters * 2.6) / 111320, MIN_DELTA) : zoomDelta;
    const [delta, setDelta] = useState(startDelta);

    const zoom = (factor: number) => {
        const nextDelta = Math.min(MAX_DELTA, Math.max(MIN_DELTA, delta * factor));
        setDelta(nextDelta);
        mapRef.current?.animateToRegion(
            {
                latitude: location.latitude,
                longitude: location.longitude,
                latitudeDelta: nextDelta,
                longitudeDelta: nextDelta,
            },
            200
        );
    };

    const region = {
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: delta,
        longitudeDelta: delta,
    };

    const coordinate = { latitude: location.latitude, longitude: location.longitude };

    return (
        <View className="flex-1" style={style}>
            <MapView ref={mapRef} style={{ flex: 1 }} initialRegion={region}>
                {radiusMeters ? (
                    <Circle
                        center={coordinate}
                        radius={radiusMeters}
                        strokeColor="#065F46"
                        strokeWidth={2}
                        fillColor="rgba(6, 95, 70, 0.15)"
                    />
                ) : null}
            </MapView>

            <TouchableOpacity
                className="absolute right-2 top-2 h-8 w-8 items-center justify-center rounded-full bg-white shadow"
                onPress={() => zoom(0.5)}
            >
                <Text className="text-lg font-semibold text-stone-700">+</Text>
            </TouchableOpacity>
            <TouchableOpacity
                className="absolute right-2 top-12 h-8 w-8 items-center justify-center rounded-full bg-white shadow"
                onPress={() => zoom(2)}
            >
                <Text className="text-lg font-semibold text-stone-700">−</Text>
            </TouchableOpacity>
        </View>
    );
}
