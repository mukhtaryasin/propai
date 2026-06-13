"use client";

import { useEffect } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  propertyFormSchema,
  type PropertyFormValues,
} from "@/lib/validations/schemas";
import { AU_STATES } from "@/lib/constants";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  PlaceAutocomplete,
  type PlaceSelection,
} from "@/components/maps/place-autocomplete";

type PropertyFormProps = {
  formKey?: string;
  defaultValues?: Partial<PropertyFormValues>;
  onSubmit: (values: PropertyFormValues) => void;
  onLocationChange?: (coords: { lat?: number; lng?: number }) => void;
  isSubmitting?: boolean;
};

export function PropertyForm({
  formKey,
  defaultValues,
  onSubmit,
  onLocationChange,
  isSubmitting,
}: PropertyFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<PropertyFormValues>({
    resolver: zodResolver(propertyFormSchema) as Resolver<PropertyFormValues>,
    defaultValues: {
      title: "",
      address: "",
      suburb: "",
      state: "NSW",
      latitude: undefined,
      longitude: undefined,
      propertyUrl: "",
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
      ...defaultValues,
    },
  });

  const state = watch("state");
  const address = watch("address") ?? "";

  useEffect(() => {
    if (defaultValues) {
      reset({
        title: "",
        address: "",
        suburb: "",
        state: "NSW",
        latitude: undefined,
        longitude: undefined,
        propertyUrl: "",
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
        ...defaultValues,
      });
      if (defaultValues.latitude != null && defaultValues.longitude != null) {
        onLocationChange?.({
          lat: defaultValues.latitude,
          lng: defaultValues.longitude,
        });
      }
    }
  }, [defaultValues, formKey, reset, onLocationChange]);

  function handlePlaceSelect(place: PlaceSelection) {
    setValue("address", place.address);
    if (place.suburb) setValue("suburb", place.suburb);
    if (place.state) setValue("state", place.state);
    if (place.lat != null) setValue("latitude", place.lat);
    if (place.lng != null) setValue("longitude", place.lng);
    onLocationChange?.({ lat: place.lat, lng: place.lng });
  }

  return (
    <Card className="overflow-visible">
      <CardHeader>
        <CardTitle>Property Details</CardTitle>
        <p className="text-sm text-muted-foreground">
          Search an address with Google Places or enter details manually.
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="relative z-10 space-y-2 md:col-span-2">
              <Label htmlFor="address">Address</Label>
              <PlaceAutocomplete
                id="address"
                resetKey={formKey}
                mode="geocode"
                value={address}
                onChange={(value) => setValue("address", value)}
                onPlaceSelect={handlePlaceSelect}
                placeholder="Start typing an Australian address..."
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="title">Property Title *</Label>
              <Input id="title" {...register("title")} />
              {errors.title && (
                <p className="text-xs text-destructive">{errors.title.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="suburb">Suburb *</Label>
              <Input id="suburb" {...register("suburb")} />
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
              <Label htmlFor="purchasePrice">Purchase Price *</Label>
              <Input id="purchasePrice" type="number" {...register("purchasePrice")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="depositAmount">Deposit *</Label>
              <Input id="depositAmount" type="number" {...register("depositAmount")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="interestRate">Interest Rate (%) *</Label>
              <Input
                id="interestRate"
                type="number"
                step="0.01"
                {...register("interestRate")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="loanTermYears">Loan Term (years) *</Label>
              <Input id="loanTermYears" type="number" {...register("loanTermYears")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="weeklyRent">Weekly Rent *</Label>
              <Input id="weeklyRent" type="number" {...register("weeklyRent")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="councilRatesAnnual">Council Rates (annual)</Label>
              <Input
                id="councilRatesAnnual"
                type="number"
                {...register("councilRatesAnnual")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="insuranceAnnual">Insurance (annual)</Label>
              <Input id="insuranceAnnual" type="number" {...register("insuranceAnnual")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="strataAnnual">Strata (annual)</Label>
              <Input id="strataAnnual" type="number" {...register("strataAnnual")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maintenanceAnnual">Maintenance (annual)</Label>
              <Input
                id="maintenanceAnnual"
                type="number"
                {...register("maintenanceAnnual")}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" {...register("notes")} />
            </div>
          </div>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Calculating..." : "Calculate Analysis"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
