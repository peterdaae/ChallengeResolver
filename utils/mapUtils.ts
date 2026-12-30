import { ChallengeData, ChallengeLocation, ChallengeStatus } from "@/utils/challengeData";
import { distanceInMeters } from "@/utils/challengeUtils";

// Colour of the radius circle for each status.
export const STATUS_COLOR: Record<ChallengeStatus, string> = {
    not_started: "#2563EB",
    in_progress: "#D97706",
    completed: "#065F46",
};

// ChallengeMapView shows a single pin, the target of the challenge.
// The radius is optional and is used to draw a circle around the pin.
export type ChallengeMapViewProps = {
    location: ChallengeLocation;
    radiusMeters?: number;
    // Smaller = more zoomed in.
    zoomDelta?: number;
    style?: object;
};

// AllChallengesMapView shows one radius circle per challenge in the map tab.
// statuses is a lookup { challengeId: status } for the signed in user.
// A tap on the map calls onSelect with the challenge whose circle was tapped or null.
export type AllChallengesMapViewProps = {
    challenges: ChallengeData[];
    statuses: Record<string, ChallengeStatus>;
    selectedId: string | null;
    onSelect: (id: string | null) => void;
    style?: object;
};

// Shown when there are no challenges yet.
const DEFAULT_REGION = {
    latitude: 60.3913, // Bergen
    longitude: 5.3221,
    latitudeDelta: 0.15,
    longitudeDelta: 0.15,
};

// Work out a map region that fits every challenge on screen,
// the centre is the middle of all pins, and the delta is how far apart they are.
export function getRegionForChallenges(challenges: ChallengeData[]) {
    if (challenges.length === 0) return DEFAULT_REGION;

    const latitudes = challenges.map((c) => c.location.latitude);
    const longitudes = challenges.map((c) => c.location.longitude);
    const minLat = Math.min(...latitudes);
    const maxLat = Math.max(...latitudes);
    const minLng = Math.min(...longitudes);
    const maxLng = Math.max(...longitudes);

    return {
        latitude: (minLat + maxLat) / 2,
        longitude: (minLng + maxLng) / 2,
        // * 1.5 adds some padding around the outer pins.
        // Math.max keeps a single pin (span 0) from zooming in too far.
        latitudeDelta: Math.max((maxLat - minLat) * 1.5, 0.02),
        longitudeDelta: Math.max((maxLng - minLng) * 1.5, 0.02),
    };
}


// Finds the challenge whose circle contains the tapped point. The circles have no pins,
// so we compare the distance from the tap to each target with its radius.
// If circles overlap, the one with the closest target wins.
// It reuses distanceInMeters from challengeUtils.
// This function was written with help from Claude (Anthropic).
export function findChallengeAtPoint(
    challenges: ChallengeData[],
    latitude: number,
    longitude: number
): string | null {
    let bestId: string | null = null;
    let bestDistance = Infinity;

    challenges.forEach((c) => {
        const meters = distanceInMeters(latitude, longitude, c.location.latitude, c.location.longitude);
        if (meters <= c.challengeRadiusMeters && meters < bestDistance) {
            bestId = c.id;
            bestDistance = meters;
        }
    });

    return bestId;
}