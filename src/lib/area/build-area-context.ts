import type { AreaContext } from "./types";
import { geocodeSuburb } from "./geocode";
import { buildAreaMarketTrends } from "./market-trends";
import { emptyNearbyAmenities, fetchNearbyAmenities } from "./nearby-places";

export async function buildAreaContext(input: {
  suburb: string;
  state: string;
  purchasePrice: number;
  latitude?: number;
  longitude?: number;
}): Promise<AreaContext> {
  const trends = buildAreaMarketTrends({
    suburb: input.suburb,
    state: input.state,
    purchasePrice: input.purchasePrice,
  });

  let latitude = input.latitude;
  let longitude = input.longitude;
  let dataSourceNote =
    "Market trend estimates are modelled from suburb/state patterns for research purposes. Verify with official sources before investing.";

  if (latitude == null || longitude == null) {
    const geocoded = await geocodeSuburb(input.suburb, input.state);
    if (geocoded) {
      latitude = geocoded.latitude;
      longitude = geocoded.longitude;
    }
  }

  let nearby = emptyNearbyAmenities();
  if (latitude != null && longitude != null) {
    const liveNearby = await fetchNearbyAmenities(latitude, longitude);
    const hasResults = Object.values(liveNearby).some((items) => items.length > 0);
    if (hasResults) {
      nearby = liveNearby;
      dataSourceNote +=
        " Nearby amenities sourced from Google Places within ~2.5 km.";
    } else {
      dataSourceNote +=
        " Live nearby amenity lookup unavailable — enable Places API (New) on your Google Cloud key.";
    }
  } else {
    dataSourceNote +=
      " Coordinates unavailable — nearby amenity lookup skipped.";
  }

  return {
    suburb: input.suburb,
    state: input.state,
    latitude,
    longitude,
    dataSourceNote,
    yearlyMetrics: trends.yearlyMetrics,
    currentMedianPrice: trends.currentMedianPrice,
    fiveYearGrowthPct: trends.fiveYearGrowthPct,
    vacancyRateEstimate: trends.vacancyRateEstimate,
    populationGrowthPct: trends.populationGrowthPct,
    nearby,
  };
}
