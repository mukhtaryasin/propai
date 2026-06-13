export type YearlyAreaMetric = {
  year: number;
  medianPrice: number;
  priceGrowthPct: number;
  popularityIndex: number;
  rentalDemandIndex: number;
  daysOnMarket: number;
};

export type NearbyPlace = {
  name: string;
  type: string;
  distanceKm: number;
  rating?: number | null;
};

export type NearbyAmenities = {
  schools: NearbyPlace[];
  restaurants: NearbyPlace[];
  playgrounds: NearbyPlace[];
  parks: NearbyPlace[];
  transport: NearbyPlace[];
  shopping: NearbyPlace[];
};

export type AreaContext = {
  suburb: string;
  state: string;
  latitude?: number;
  longitude?: number;
  dataSourceNote: string;
  yearlyMetrics: YearlyAreaMetric[];
  currentMedianPrice: number;
  fiveYearGrowthPct: number;
  vacancyRateEstimate: number;
  populationGrowthPct: number;
  nearby: NearbyAmenities;
};

export type AreaAnalysis = {
  summary: string;
  investment_outlook: string;
  lifestyle_score: number;
  family_appeal: string;
  rental_market: string;
  location_highlights: string[];
  amenity_insights: string[];
};
