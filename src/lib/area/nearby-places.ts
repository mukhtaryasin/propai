import type { NearbyAmenities, NearbyPlace } from "./types";

type PlacesSearchResponse = {
  places?: {
    displayName?: { text?: string };
    location?: { latitude?: number; longitude?: number };
    rating?: number;
    types?: string[];
  }[];
};

const CATEGORY_TYPES: Record<keyof NearbyAmenities, string[]> = {
  schools: ["primary_school", "secondary_school", "school"],
  restaurants: ["restaurant", "cafe"],
  playgrounds: ["playground", "park"],
  parks: ["park", "national_park"],
  transport: ["train_station", "bus_station", "transit_station", "subway_station"],
  shopping: ["shopping_mall", "supermarket", "department_store"],
};

function getGoogleMapsApiKey() {
  return (
    process.env.GOOGLE_MAPS_API_KEY ??
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ??
    ""
  );
}

function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function searchNearbyCategory(
  latitude: number,
  longitude: number,
  types: string[],
  maxResults = 5
): Promise<NearbyPlace[]> {
  const apiKey = getGoogleMapsApiKey();
  if (!apiKey) return [];

  const res = await fetch("https://places.googleapis.com/v1/places:searchNearby", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask":
        "places.displayName,places.location,places.rating,places.types",
    },
    body: JSON.stringify({
      includedTypes: types,
      maxResultCount: maxResults,
      rankPreference: "DISTANCE",
      locationRestriction: {
        circle: {
          center: { latitude, longitude },
          radius: 2500,
        },
      },
    }),
  });

  if (!res.ok) return [];

  const data = (await res.json()) as PlacesSearchResponse;
  return (data.places ?? [])
    .map((place) => {
      const lat = place.location?.latitude;
      const lng = place.location?.longitude;
      if (lat == null || lng == null) return null;

      return {
        name: place.displayName?.text ?? "Unnamed place",
        type: place.types?.[0] ?? types[0] ?? "place",
        distanceKm: Math.round(haversineKm(latitude, longitude, lat, lng) * 10) / 10,
        rating: place.rating ?? null,
      } satisfies NearbyPlace;
    })
    .filter((place): place is NearbyPlace => place != null)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

export function emptyNearbyAmenities(): NearbyAmenities {
  return {
    schools: [],
    restaurants: [],
    playgrounds: [],
    parks: [],
    transport: [],
    shopping: [],
  };
}

export async function fetchNearbyAmenities(
  latitude: number,
  longitude: number
): Promise<NearbyAmenities> {
  const entries = await Promise.all(
    (Object.keys(CATEGORY_TYPES) as (keyof NearbyAmenities)[]).map(
      async (category) => {
        const places = await searchNearbyCategory(
          latitude,
          longitude,
          CATEGORY_TYPES[category]
        );
        return [category, places] as const;
      }
    )
  );

  return Object.fromEntries(entries) as NearbyAmenities;
}
