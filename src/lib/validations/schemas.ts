import { z } from "zod";

export const nearbyPlaceSchema = z.object({
  name: z.string(),
  type: z.string(),
  distanceKm: z.number(),
  rating: z.number().nullable().optional(),
});

export const nearbyAmenitiesSchema = z.object({
  schools: z.array(nearbyPlaceSchema),
  restaurants: z.array(nearbyPlaceSchema),
  playgrounds: z.array(nearbyPlaceSchema),
  parks: z.array(nearbyPlaceSchema),
  transport: z.array(nearbyPlaceSchema),
  shopping: z.array(nearbyPlaceSchema),
});

export const yearlyAreaMetricSchema = z.object({
  year: z.number(),
  medianPrice: z.number(),
  priceGrowthPct: z.number(),
  popularityIndex: z.number(),
  rentalDemandIndex: z.number(),
  daysOnMarket: z.number(),
});

export const areaContextSchema = z.object({
  suburb: z.string(),
  state: z.string(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  dataSourceNote: z.string(),
  yearlyMetrics: z.array(yearlyAreaMetricSchema),
  currentMedianPrice: z.number(),
  fiveYearGrowthPct: z.number(),
  vacancyRateEstimate: z.number(),
  populationGrowthPct: z.number(),
  nearby: nearbyAmenitiesSchema,
});

export const areaAnalysisSchema = z.object({
  summary: z.string(),
  investment_outlook: z.string(),
  lifestyle_score: z.number(),
  family_appeal: z.string(),
  rental_market: z.string(),
  location_highlights: z.array(z.string()),
  amenity_insights: z.array(z.string()),
});

export type AreaContext = z.infer<typeof areaContextSchema>;
export type AreaAnalysis = z.infer<typeof areaAnalysisSchema>;
export type NearbyPlace = z.infer<typeof nearbyPlaceSchema>;

export const propertyReportSchema = z.object({
  rating: z.enum(["Good", "Moderate", "High Risk"]),
  summary: z.string(),
  strengths: z.array(z.string()),
  risks: z.array(z.string()),
  questions_to_ask_agent: z.array(z.string()),
  due_diligence_checklist: z.array(z.string()),
  final_recommendation: z.string(),
  area_analysis: areaAnalysisSchema.optional(),
  area_context: areaContextSchema.optional(),
});

export type PropertyReportContent = z.infer<typeof propertyReportSchema>;

export const propertyReportRequestSchema = z.object({
  propertyTitle: z.string().min(1),
  suburb: z.string().min(1),
  state: z.string().min(1),
  purchasePrice: z.number().positive(),
  depositAmount: z.number().min(0),
  interestRate: z.number().min(0),
  loanTermYears: z.number().int().positive(),
  weeklyRent: z.number().min(0),
  grossYield: z.number(),
  netYield: z.number(),
  monthlyCashFlow: z.number(),
  annualCashFlow: z.number(),
  monthlyRepayment: z.number(),
  notes: z.string().optional(),
  propertyId: z.string().uuid().optional(),
  analysisId: z.string().uuid().optional(),
  latitude: z.coerce.number().optional(),
  longitude: z.coerce.number().optional(),
  address: z.string().optional(),
  bedrooms: z.coerce.number().int().min(0).optional(),
  bathrooms: z.coerce.number().min(0).optional(),
  carSpaces: z.coerce.number().int().min(0).optional(),
  propertyUrl: z.string().optional(),
  councilRatesAnnual: z.coerce.number().min(0).optional(),
  strataAnnual: z.coerce.number().min(0).optional(),
});

export const emailReportRequestSchema = z.object({
  reportId: z.string().uuid(),
});

export const propertyUrlSchema = z.object({
  url: z.string().url("Enter a valid property listing URL"),
});

export const extractedPropertySchema = z.object({
  title: z.string().min(1),
  address: z.string().optional(),
  suburb: z.string().min(1),
  state: z.string().min(1),
  purchasePrice: z.number().positive().nullable().optional(),
  weeklyRent: z.number().min(0).nullable().optional(),
  bedrooms: z.number().int().min(0).nullable().optional(),
  bathrooms: z.number().min(0).nullable().optional(),
  carSpaces: z.number().int().min(0).nullable().optional(),
  councilRatesAnnual: z.number().min(0).nullable().optional(),
  strataAnnual: z.number().min(0).nullable().optional(),
  propertyType: z.string().nullable().optional(),
  notes: z.string().optional(),
  confidence: z.enum(["high", "medium", "low"]),
  sourceSnippet: z.string().optional(),
});

export type ExtractedProperty = z.infer<typeof extractedPropertySchema>;

export const propertyFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  address: z.string().optional(),
  suburb: z.string().min(1, "Suburb is required"),
  state: z.string().min(1, "State is required"),
  latitude: z.coerce.number().optional(),
  longitude: z.coerce.number().optional(),
  propertyUrl: z.union([z.string().url(), z.literal("")]).optional(),
  bedrooms: z.coerce.number().int().min(0).optional(),
  bathrooms: z.coerce.number().min(0).optional(),
  carSpaces: z.coerce.number().int().min(0).optional(),
  purchasePrice: z.coerce.number().positive("Purchase price must be positive"),
  depositAmount: z.coerce.number().min(0),
  interestRate: z.coerce.number().min(0),
  loanTermYears: z.coerce.number().int().positive(),
  weeklyRent: z.coerce.number().min(0),
  councilRatesAnnual: z.coerce.number().min(0).optional(),
  insuranceAnnual: z.coerce.number().min(0).optional(),
  strataAnnual: z.coerce.number().min(0).optional(),
  maintenanceAnnual: z.coerce.number().min(0).optional(),
  notes: z.string().optional(),
});

export type PropertyFormValues = z.infer<typeof propertyFormSchema>;

export const watchlistFormSchema = z.object({
  itemType: z.enum(["suburb", "property"]),
  itemName: z.string().min(1),
  suburb: z.string().optional(),
  state: z.string().optional(),
  notes: z.string().optional(),
});

export const portfolioFormSchema = z.object({
  name: z.string().min(1),
  purchasePrice: z.coerce.number().min(0),
  currentValue: z.coerce.number().min(0),
  loanBalance: z.coerce.number().min(0),
  weeklyRent: z.coerce.number().min(0),
  monthlyExpenses: z.coerce.number().min(0),
  purchaseDate: z.string().optional(),
});

export const suburbSearchSchema = z.object({
  suburb: z.string().min(1),
  state: z.string().min(1),
});
