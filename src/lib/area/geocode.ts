export type GeocodeResult = {
  latitude: number;
  longitude: number;
  formattedAddress: string;
};

function getGoogleMapsApiKey() {
  return (
    process.env.GOOGLE_MAPS_API_KEY ??
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ??
    ""
  );
}

export async function geocodeSuburb(
  suburb: string,
  state: string
): Promise<GeocodeResult | null> {
  const apiKey = getGoogleMapsApiKey();
  if (!apiKey) return null;

  const query = encodeURIComponent(`${suburb}, ${state}, Australia`);
  const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${query}&key=${apiKey}&region=au`;

  const res = await fetch(url, { next: { revalidate: 86400 } });
  if (!res.ok) return null;

  const data = (await res.json()) as {
    status?: string;
    results?: {
      formatted_address?: string;
      geometry?: { location?: { lat?: number; lng?: number } };
    }[];
  };

  if (data.status !== "OK" || !data.results?.[0]?.geometry?.location) {
    return null;
  }

  const location = data.results[0].geometry.location;
  if (location.lat == null || location.lng == null) return null;

  return {
    latitude: location.lat,
    longitude: location.lng,
    formattedAddress: data.results[0].formatted_address ?? `${suburb}, ${state}`,
  };
}
