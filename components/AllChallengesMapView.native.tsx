// The radius circles, status colours and tap handling are our own additions, with help from Claude (Anthropic).
import React from "react";
import MapView, { Circle } from "react-native-maps";
import {
    AllChallengesMapViewProps,
    findChallengeAtPoint,
    getRegionForChallenges,
    STATUS_COLOR,
} from "@/utils/mapUtils";

export default function AllChallengesMapView ({
    challenges,
    statuses,
    selectedId,
    onSelect,
    style,
}: AllChallengesMapViewProps) {

    // initialRegion is only used when the map first mounts. Changing the key
    // when the list of challenges changes remounts the map, so it fits all circles again.
    const mapKey = challenges.map((c) => c.id).join(",");

    return (
        <MapView
            key={mapKey}
            style={[{ flex: 1 }, style]}
            initialRegion={getRegionForChallenges(challenges)}
            // There are no pins to tap, so we check which circle the tap landed in
            onPress={(e) => {
                const { latitude, longitude } = e.nativeEvent.coordinate;
                onSelect(findChallengeAtPoint(challenges, latitude, longitude));
            }}
        >
            {challenges.map((c) => {
                const color = STATUS_COLOR[statuses[c.id] ?? "not_started"];
                return (
                    // ${color}33 is the same colour with about 20% opacity
                    <Circle
                        key={c.id}
                        center={{ latitude: c.location.latitude, longitude: c.location.longitude }}
                        radius={c.challengeRadiusMeters}
                        strokeColor={color}
                        strokeWidth={c.id === selectedId ? 4 : 2}
                        fillColor={`${color}33`}
                    />
                );
            })}
        </MapView>
    );

}