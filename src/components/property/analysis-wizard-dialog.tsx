"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  propertyFormSchema,
  type PropertyFormValues,
  type ExtractedProperty,
} from "@/lib/validations/schemas";
import { AU_STATES } from "@/lib/constants";
import { calculatePropertyAnalysis } from "@/lib/calculations/property";
import { propertyToFormValues } from "@/lib/property/saved-analysis";
import type { SavedAnalysis } from "@/lib/property/saved-analysis";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  PlaceAutocomplete,
  type PlaceSelection,
} from "@/components/maps/place-autocomplete";
import { GoogleMap } from "@/components/maps/google-map";
import { PropertyResults } from "@/components/property/property-results";
import { formatCurrency, formatPercent, cn } from "@/lib/utils";
import { Loader2, ChevronLeft, ChevronRight, Link2, Sparkles } from "lucide-react";

const STEPS = [
  { id: "import", label: "Import" },
  { id: "property", label: "Property" },
  { id: "finance", label: "Finance" },
  { id: "costs", label: "Income & costs" },
  { id: "review", label: "Review" },
] as const;

type StepId = (typeof STEPS)[number]["id"];

const STEP_FIELDS: Record<StepId, (keyof PropertyFormValues)[]> = {
  import: [],
  property: ["title", "suburb", "state", "purchasePrice"],
  finance: ["depositAmount", "interestRate", "loanTermYears"],
  costs: ["weeklyRent"],
  review: [],
};

type AnalysisWizardDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  initialAnalysis?: SavedAnalysis | null;
  onSubmit: (
    values: PropertyFormValues,
    results: ReturnType<typeof calculatePropertyAnalysis>
  ) => Promise<void>;
};

const EMPTY_FORM_VALUES: PropertyFormValues = {
  title: "",
  address: "",
  suburb: "",
  state: "NSW",
  propertyUrl: "",
  bedrooms: undefined,
  bathrooms: undefined,
  carSpaces: undefined,
  purchasePrice: 750000,
  depositAmount: 150000,
  interestRate: 6.5,
  loanTermYears: 30,
  weeklyRent: 650,
  councilRatesAnnual: 2000,
  insuranceAnnual: 1200,
  strataAnnual: 0,
  maintenanceAnnual: 1500,
  notes: "",
};

function getInitialFormValues(initialAnalysis?: SavedAnalysis | null): PropertyFormValues {
  if (initialAnalysis) {
    return propertyToFormValues(initialAnalysis.properties);
  }
  return EMPTY_FORM_VALUES;
}

function toFormValuesFromExtracted(
  extracted: ExtractedProperty & { propertyUrl?: string }
): Partial<PropertyFormValues> {
  const deposit =
    extracted.purchasePrice != null
      ? Math.round(extracted.purchasePrice * 0.2)
      : undefined;

  const notes = [
    extracted.notes,
    extracted.propertyType ? `Type: ${extracted.propertyType}` : null,
    extracted.carSpaces != null ? `${extracted.carSpaces} car spaces` : null,
    extracted.sourceSnippet ? `Source: ${extracted.sourceSnippet}` : null,
    extracted.confidence ? `AI confidence: ${extracted.confidence}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  return {
    title: extracted.title,
    address: extracted.address ?? "",
    suburb: extracted.suburb,
    state: extracted.state,
    propertyUrl: extracted.propertyUrl ?? "",
    bedrooms: extracted.bedrooms ?? undefined,
    bathrooms: extracted.bathrooms ?? undefined,
    carSpaces: extracted.carSpaces ?? undefined,
    purchasePrice: extracted.purchasePrice ?? 750000,
    depositAmount: deposit ?? 150000,
    weeklyRent: extracted.weeklyRent ?? 650,
    councilRatesAnnual: extracted.councilRatesAnnual ?? undefined,
    strataAnnual: extracted.strataAnnual ?? undefined,
    notes,
  };
}

export function AnalysisWizardDialog({
  open,
  onOpenChange,
  mode,
  initialAnalysis,
  onSubmit,
}: AnalysisWizardDialogProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [mapCoords, setMapCoords] = useState<{ lat?: number; lng?: number }>({});
  const [importUrl, setImportUrl] = useState("");
  const [importLoading, setImportLoading] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [runError, setRunError] = useState<string | null>(null);
  const [previewResults, setPreviewResults] = useState<ReturnType<
    typeof calculatePropertyAnalysis
  > | null>(null);

  const formKey = mode === "edit" && initialAnalysis ? initialAnalysis.id : "create";

  const initialFormValues = useMemo(
    () => getInitialFormValues(initialAnalysis),
    [initialAnalysis?.id]
  );

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    trigger,
    getValues,
    formState: { errors },
  } = useForm<PropertyFormValues>({
    resolver: zodResolver(propertyFormSchema) as Resolver<PropertyFormValues>,
    defaultValues: initialFormValues,
  });

  const state = watch("state");
  const address = watch("address") ?? "";
  const title = watch("title");
  const latitude = watch("latitude");
  const longitude = watch("longitude");
  const currentStep = STEPS[stepIndex].id;

  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      setStepIndex(mode === "edit" ? 1 : 0);
      setMapCoords(
        initialAnalysis?.properties.latitude != null
          ? {
              lat: initialAnalysis.properties.latitude ?? undefined,
              lng: initialAnalysis.properties.longitude ?? undefined,
            }
          : {}
      );
      setImportUrl("");
      setImportError(null);
      setImportNotice(null);
      setRunError(null);
      setPreviewResults(null);
      reset(initialFormValues);
    }
    wasOpenRef.current = open;
  }, [open, mode, initialFormValues, initialAnalysis, reset]);

  function handlePlaceSelect(place: PlaceSelection) {
    setValue("address", place.address);
    if (place.suburb) setValue("suburb", place.suburb);
    if (place.state) setValue("state", place.state);
    if (place.lat != null) setValue("latitude", place.lat);
    if (place.lng != null) setValue("longitude", place.lng);
    setMapCoords({ lat: place.lat, lng: place.lng });
  }

  async function handleExtractUrl() {
    setImportLoading(true);
    setImportError(null);
    setImportNotice(null);
    try {
      const res = await fetch("/api/ai/extract-property", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: importUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Extraction failed");

      const prefill = toFormValuesFromExtracted({
        ...data.extracted,
        propertyUrl: importUrl,
      });
      reset({ ...getValues(), ...prefill });
      setImportNotice(`Imported "${data.extracted.title}" — review the next steps.`);
      setStepIndex(1);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : "Import failed");
    } finally {
      setImportLoading(false);
    }
  }

  async function goNext() {
    if (currentStep === "import") {
      setStepIndex(1);
      return;
    }

    const fields = STEP_FIELDS[currentStep];
    if (fields.length > 0) {
      const valid = await trigger(fields);
      if (!valid) return;
    }

    if (currentStep === "costs") {
      const v = getValues();
      setPreviewResults(
        calculatePropertyAnalysis({
          purchasePrice: v.purchasePrice,
          depositAmount: v.depositAmount,
          interestRate: v.interestRate,
          loanTermYears: v.loanTermYears,
          weeklyRent: v.weeklyRent,
          councilRatesAnnual: v.councilRatesAnnual,
          insuranceAnnual: v.insuranceAnnual,
          strataAnnual: v.strataAnnual,
          maintenanceAnnual: v.maintenanceAnnual,
        })
      );
    }

    setStepIndex((i) => Math.min(i + 1, STEPS.length - 1));
  }

  function goBack() {
    setStepIndex((i) => Math.max(i - 1, mode === "edit" ? 1 : 0));
  }

  async function runAnalysis(values: PropertyFormValues) {
    setIsRunning(true);
    setRunError(null);
    try {
      const results =
        previewResults ??
        calculatePropertyAnalysis({
          purchasePrice: values.purchasePrice,
          depositAmount: values.depositAmount,
          interestRate: values.interestRate,
          loanTermYears: values.loanTermYears,
          weeklyRent: values.weeklyRent,
          councilRatesAnnual: values.councilRatesAnnual,
          insuranceAnnual: values.insuranceAnnual,
          strataAnnual: values.strataAnnual,
          maintenanceAnnual: values.maintenanceAnnual,
        });

      await onSubmit(values, results);
      onOpenChange(false);
    } catch (err) {
      setRunError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setIsRunning(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>
            {mode === "edit" ? "Update analysis" : "Create property analysis"}
          </DialogTitle>
          <DialogDescription>
            Step {stepIndex + 1} of {STEPS.length} — {STEPS[stepIndex].label}
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-1">
          {STEPS.map((step, index) => (
            <div
              key={step.id}
              className={cn(
                "h-1 flex-1 rounded-full transition-colors",
                index <= stepIndex ? "bg-primary" : "bg-muted"
              )}
            />
          ))}
        </div>

        <form
          onSubmit={handleSubmit(runAnalysis)}
          className="space-y-4"
          onKeyDown={(e) => {
            if (e.key === "Enter" && currentStep !== "review") {
              e.preventDefault();
            }
          }}
        >
          {currentStep === "import" && mode === "create" && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Optionally import from a listing URL, or skip to enter details manually.
              </p>
              <div className="space-y-2">
                <Label htmlFor="import-url">Listing URL</Label>
                <Input
                  id="import-url"
                  type="url"
                  placeholder="https://www.domain.com.au/..."
                  value={importUrl}
                  onChange={(e) => setImportUrl(e.target.value)}
                />
              </div>
              {importError && (
                <p className="text-sm text-destructive">{importError}</p>
              )}
              {importNotice && (
                <p className="text-sm text-primary">{importNotice}</p>
              )}
              <Button
                type="button"
                variant="secondary"
                disabled={importLoading || !importUrl.trim()}
                onClick={handleExtractUrl}
              >
                {importLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="mr-2 h-4 w-4" />
                )}
                Extract with AI
              </Button>
              <Button type="button" variant="outline" onClick={() => setStepIndex(1)}>
                <Link2 className="mr-2 h-4 w-4" />
                Skip — enter manually
              </Button>
            </div>
          )}

          {currentStep === "property" && (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="relative z-10 space-y-2 md:col-span-2">
                <Label>Address</Label>
                <PlaceAutocomplete
                  resetKey={formKey}
                  mode="geocode"
                  value={address}
                  onChange={(v) => setValue("address", v)}
                  onPlaceSelect={handlePlaceSelect}
                  placeholder="Search Australian address..."
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="wizard-title">Property title *</Label>
                <Input id="wizard-title" {...register("title")} />
                {errors.title && (
                  <p className="text-xs text-destructive">{errors.title.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="wizard-suburb">Suburb *</Label>
                <Input id="wizard-suburb" {...register("suburb")} />
                {errors.suburb && (
                  <p className="text-xs text-destructive">{errors.suburb.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>State *</Label>
                <Select value={state} onValueChange={(v) => setValue("state", v)}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {AU_STATES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="wizard-price">Price (AUD) *</Label>
                <Input id="wizard-price" type="number" {...register("purchasePrice")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="wizard-bedrooms">Bedrooms</Label>
                <Input id="wizard-bedrooms" type="number" min={0} {...register("bedrooms")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="wizard-bathrooms">Bathrooms</Label>
                <Input
                  id="wizard-bathrooms"
                  type="number"
                  min={0}
                  step="0.5"
                  {...register("bathrooms")}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="wizard-car">Car spaces</Label>
                <Input id="wizard-car" type="number" min={0} {...register("carSpaces")} />
              </div>
              <div className="md:col-span-2">
                <GoogleMap
                  latitude={mapCoords.lat ?? latitude}
                  longitude={mapCoords.lng ?? longitude}
                  label={address || title || "Property location"}
                />
              </div>
            </div>
          )}

          {currentStep === "finance" && (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="wizard-deposit">Deposit *</Label>
                <Input id="wizard-deposit" type="number" {...register("depositAmount")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="wizard-rate">Interest rate (%) *</Label>
                <Input
                  id="wizard-rate"
                  type="number"
                  step="0.01"
                  {...register("interestRate")}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="wizard-term">Loan term (years) *</Label>
                <Input id="wizard-term" type="number" {...register("loanTermYears")} />
              </div>
            </div>
          )}

          {currentStep === "costs" && (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="wizard-rent">Rent estimate (weekly) *</Label>
                <Input id="wizard-rent" type="number" {...register("weeklyRent")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="wizard-council">Council rates (annual)</Label>
                <Input id="wizard-council" type="number" {...register("councilRatesAnnual")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="wizard-strata">Strata / body corporate (annual)</Label>
                <Input id="wizard-strata" type="number" {...register("strataAnnual")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="wizard-insurance">Insurance (annual)</Label>
                <Input id="wizard-insurance" type="number" {...register("insuranceAnnual")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="wizard-maintenance">Maintenance (annual)</Label>
                <Input
                  id="wizard-maintenance"
                  type="number"
                  {...register("maintenanceAnnual")}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="wizard-notes">Notes</Label>
                <Textarea id="wizard-notes" {...register("notes")} />
              </div>
            </div>
          )}

          {currentStep === "review" && previewResults && (
            <div className="space-y-4">
              <div className="grid gap-2 rounded-none border border-border p-4 text-sm md:grid-cols-2">
                <div>
                  <span className="text-muted-foreground">Property: </span>
                  {getValues("title")}
                </div>
                <div>
                  <span className="text-muted-foreground">Location: </span>
                  {getValues("suburb")}, {getValues("state")}
                </div>
                <div>
                  <span className="text-muted-foreground">Price: </span>
                  {formatCurrency(getValues("purchasePrice"))}
                </div>
                <div>
                  <span className="text-muted-foreground">Gross yield: </span>
                  {formatPercent(previewResults.grossYield)}
                </div>
              </div>
              <PropertyResults results={previewResults} />
              {runError && <p className="text-sm text-destructive">{runError}</p>}
            </div>
          )}

          <DialogFooter className="gap-2 sm:justify-between">
            <div>
              {stepIndex > (mode === "edit" ? 1 : 0) && (
                <Button type="button" variant="outline" onClick={goBack}>
                  <ChevronLeft className="mr-1 h-4 w-4" />
                  Back
                </Button>
              )}
            </div>
            <div className="flex gap-2">
              {currentStep !== "review" ? (
                <Button type="button" onClick={goNext}>
                  Next
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              ) : (
                <Button type="submit" disabled={isRunning}>
                  {isRunning && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {mode === "edit" ? "Update & rerun" : "Generate analysis"}
                </Button>
              )}
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
