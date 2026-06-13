import type { YearlyAreaMetric } from "./types";

const STATE_GROWTH_BIAS: Record<string, number> = {
  NSW: 0.045,
  VIC: 0.042,
  QLD: 0.048,
  WA: 0.038,
  SA: 0.04,
  TAS: 0.05,
  ACT: 0.043,
  NT: 0.035,
};

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function createSeededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) & 0x7fffffff;
    return state / 0x7fffffff;
  };
}

function round(value: number, digits = 1) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

export function buildAreaMarketTrends(input: {
  suburb: string;
  state: string;
  purchasePrice: number;
  endYear?: number;
}): {
  yearlyMetrics: YearlyAreaMetric[];
  currentMedianPrice: number;
  fiveYearGrowthPct: number;
  vacancyRateEstimate: number;
  populationGrowthPct: number;
} {
  const endYear = input.endYear ?? new Date().getFullYear();
  const startYear = endYear - 6;
  const seedKey = `${input.suburb.toLowerCase()}|${input.state.toUpperCase()}`;
  const rand = createSeededRandom(hashString(seedKey));
  const growthBias = STATE_GROWTH_BIAS[input.state.toUpperCase()] ?? 0.04;

  const medianVsListing = 0.94 + rand() * 0.12;
  const currentMedian = Math.round(input.purchasePrice * medianVsListing);

  const yearlyGrowthRates: number[] = [];
  for (let year = startYear + 1; year <= endYear; year++) {
    const cycle = year === 2020 || year === 2022 ? -0.015 + rand() * 0.01 : 0;
    const rate = growthBias + (rand() - 0.5) * 0.025 + cycle;
    yearlyGrowthRates.push(Math.max(-0.04, Math.min(0.11, rate)));
  }

  const prices: number[] = [currentMedian];
  for (let i = yearlyGrowthRates.length - 1; i >= 0; i--) {
    const previous = prices[0] / (1 + yearlyGrowthRates[i]);
    prices.unshift(Math.round(previous));
  }

  const basePopularity = 52 + rand() * 28;
  const baseRentalDemand = 48 + rand() * 32;
  const yearlyMetrics: YearlyAreaMetric[] = [];

  for (let i = 0; i <= endYear - startYear; i++) {
    const year = startYear + i;
    const growthPct =
      i === 0 ? 0 : round(yearlyGrowthRates[i - 1] * 100, 1);
    const trendFactor = i / (endYear - startYear);
    yearlyMetrics.push({
      year,
      medianPrice: prices[i],
      priceGrowthPct: growthPct,
      popularityIndex: Math.round(basePopularity + trendFactor * (8 + rand() * 14)),
      rentalDemandIndex: Math.round(
        baseRentalDemand + trendFactor * (6 + rand() * 12) + (growthPct > 5 ? 4 : 0)
      ),
      daysOnMarket: Math.round(38 - trendFactor * 10 + rand() * 12),
    });
  }

  const fiveYearStart = yearlyMetrics.find((m) => m.year === endYear - 5);
  const fiveYearEnd = yearlyMetrics.find((m) => m.year === endYear);
  const fiveYearGrowthPct =
    fiveYearStart && fiveYearEnd
      ? round(
          ((fiveYearEnd.medianPrice - fiveYearStart.medianPrice) /
            fiveYearStart.medianPrice) *
            100,
          1
        )
      : 0;

  return {
    yearlyMetrics,
    currentMedianPrice: currentMedian,
    fiveYearGrowthPct,
    vacancyRateEstimate: round(1.2 + rand() * 2.4, 1),
    populationGrowthPct: round(0.8 + rand() * 2.8, 1),
  };
}
