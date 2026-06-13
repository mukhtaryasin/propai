"use client";

import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  importPlacesLibrary,
  loadGoogleMaps,
  parseAustralianAddressComponents,
} from "@/lib/google-maps/loader";

export type PlaceSelection = {
  address: string;
  suburb: string;
  state: string;
  lat?: number;
  lng?: number;
};

type PlaceAutocompleteElementHost = HTMLElement & {
  placeholder?: string;
  value?: string;
  includedRegionCodes?: string[];
  includedPrimaryTypes?: string[];
};

type PlaceAutocompleteProps = {
  value: string;
  onChange: (value: string) => void;
  onPlaceSelect?: (place: PlaceSelection) => void;
  placeholder?: string;
  id?: string;
  className?: string;
  resetKey?: string;
  mode?: "address" | "geocode";
};

export function PlaceAutocomplete({
  value,
  onChange,
  onPlaceSelect,
  placeholder = "Search Australian address or suburb...",
  id,
  className,
  resetKey,
  mode = "geocode",
}: PlaceAutocompleteProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const elementRef = useRef<PlaceAutocompleteElementHost | null>(null);
  const onChangeRef = useRef(onChange);
  const onPlaceSelectRef = useRef(onPlaceSelect);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  useEffect(() => {
    onChangeRef.current = onChange;
    onPlaceSelectRef.current = onPlaceSelect;
  });

  useEffect(() => {
    if (!apiKey || !hostRef.current) return;

    let cancelled = false;
    let selectHandler: ((event: Event) => void) | null = null;
    let inputHandler: (() => void) | null = null;

    async function init() {
      try {
        await loadGoogleMaps(apiKey!, ["places"]);
        const { PlaceAutocompleteElement } = await importPlacesLibrary();
        if (cancelled || !hostRef.current) return;

        hostRef.current.replaceChildren();

        const element = new PlaceAutocompleteElement({
          includedRegionCodes: ["au"],
        }) as PlaceAutocompleteElementHost;

        element.placeholder = placeholder;
        element.className = "proppilot-place-autocomplete";
        if (id) element.id = id;

        if (mode === "address") {
          element.includedPrimaryTypes = ["street_address", "premise", "subpremise"];
        }

        selectHandler = async (event: Event) => {
          const evt = event as Event & {
            placePrediction?: {
              toPlace: () => Promise<{
                fetchFields: (opts: { fields: string[] }) => Promise<void>;
                formattedAddress?: string;
                addressComponents?: Array<{
                  longText?: string;
                  shortText?: string;
                  types: string[];
                }>;
                location?: { lat: () => number; lng: () => number } | null;
              }>;
            };
          };

          const prediction =
            evt.placePrediction ??
            (event as CustomEvent).detail?.placePrediction;
          if (!prediction) return;

          try {
            const place = await prediction.toPlace();
            await place.fetchFields({
              fields: ["formattedAddress", "addressComponents", "location"],
            });

            const parsed = parseAustralianAddressComponents(
              place.formattedAddress ?? element.value ?? "",
              place.addressComponents,
              place.location
            );

            const address = parsed.address || element.value || "";
            element.value = address;

            onChangeRef.current(address);
            onPlaceSelectRef.current?.({
              address,
              suburb: parsed.suburb,
              state: parsed.state,
              lat: parsed.latitude,
              lng: parsed.longitude,
            });
          } catch (error) {
            console.error("Place select error:", error);
          }
        };

        inputHandler = () => {
          onChangeRef.current(element.value ?? "");
        };

        element.addEventListener("gmp-select", selectHandler);
        element.addEventListener("input", inputHandler);

        hostRef.current.appendChild(element);
        elementRef.current = element;
        element.value = value ?? "";

        setReady(true);
        setLoadError(null);
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error instanceof Error ? error.message : "Failed to load Google Places"
          );
        }
      }
    }

    void init();

    return () => {
      cancelled = true;
      const element = elementRef.current;
      if (element && selectHandler) {
        element.removeEventListener("gmp-select", selectHandler);
      }
      if (element && inputHandler) {
        element.removeEventListener("input", inputHandler);
      }
      elementRef.current = null;
      hostRef.current?.replaceChildren();
      setReady(false);
    };
    // resetKey remounts widget when form is reset
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey, mode, resetKey, placeholder, id]);

  useEffect(() => {
    const element = elementRef.current;
    if (!element || !ready) return;
    if (document.activeElement === element || element.contains(document.activeElement)) {
      return;
    }
    if ((element.value ?? "") !== (value ?? "")) {
      element.value = value ?? "";
    }
  }, [value, ready]);

  if (!apiKey) {
    return (
      <Input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY for autocomplete"
        className={className}
      />
    );
  }

  return (
    <div className={cn("place-autocomplete-host", className)}>
      <div ref={hostRef} aria-busy={!ready && !loadError} />
      {loadError ? (
        <p className="mt-1 text-xs text-destructive">{loadError}</p>
      ) : null}
    </div>
  );
}
