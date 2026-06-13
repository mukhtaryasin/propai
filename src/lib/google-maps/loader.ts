type GoogleMapsCallback = () => void;

let loadPromise: Promise<void> | null = null;

declare global {
  interface Window {
    google?: {
      maps: {
        Map: new (el: HTMLElement, opts: object) => unknown;
        Marker: new (opts: object) => unknown;
        importLibrary: (name: string) => Promise<unknown>;
        places: {
          Autocomplete: new (input: HTMLInputElement, opts: object) => GoogleAutocomplete;
          PlaceAutocompleteElement: new (opts?: object) => HTMLElement & {
            placeholder?: string;
            value?: string;
            includedRegionCodes?: string[];
            includedPrimaryTypes?: string[];
          };
        };
        event: {
          clearInstanceListeners: (instance: object) => void;
          removeListener: (listener: { remove: () => void }) => void;
        };
      };
    };
    __googleMapsCallbacks?: GoogleMapsCallback[];
    __onGoogleMapsLoaded?: () => void;
  }
}

type GoogleAutocomplete = {
  addListener: (event: string, cb: () => void) => { remove: () => void };
  getPlace: () => GooglePlaceResult;
};

export type GooglePlaceResult = {
  place_id?: string;
  name?: string;
  formatted_address?: string;
  geometry?: { location?: { lat: () => number; lng: () => number } };
  address_components?: {
    long_name: string;
    short_name: string;
    types: string[];
  }[];
};

export type GoogleAddressComponent = {
  longText?: string;
  shortText?: string;
  types: string[];
};

export type ParsedAustralianPlace = {
  address: string;
  suburb: string;
  state: string;
  latitude?: number;
  longitude?: number;
};

export function loadGoogleMaps(apiKey: string, libraries: ("places")[] = []) {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Google Maps can only load in the browser"));
  }

  if (window.google?.maps && (!libraries.includes("places") || window.google.maps.places)) {
    return Promise.resolve();
  }

  if (loadPromise) return loadPromise;

  loadPromise = new Promise((resolve, reject) => {
    const scriptId = "google-maps-script";
    const existing = document.getElementById(scriptId) as HTMLScriptElement | null;

    const finish = () => {
      if (!window.google?.maps) {
        reject(new Error("Google Maps failed to initialize"));
        return;
      }
      if (libraries.includes("places") && !window.google.maps.places) {
        reject(new Error("Google Places library failed to load"));
        return;
      }
      resolve();
    };

    window.__googleMapsCallbacks = window.__googleMapsCallbacks ?? [];
    window.__googleMapsCallbacks.push(finish);

    window.__onGoogleMapsLoaded = () => {
      window.__googleMapsCallbacks?.forEach((cb) => cb());
      window.__googleMapsCallbacks = [];
    };

    if (existing) {
      if (window.google?.maps) {
        finish();
        return;
      }
      existing.addEventListener("load", () => window.__onGoogleMapsLoaded?.(), { once: true });
      return;
    }

    const params = new URLSearchParams({
      key: apiKey,
      callback: "__onGoogleMapsLoaded",
      loading: "async",
    });
    if (libraries.length) params.set("libraries", libraries.join(","));

    const script = document.createElement("script");
    script.id = scriptId;
    script.src = `https://maps.googleapis.com/maps/api/js?${params.toString()}`;
    script.async = true;
    script.defer = true;
    script.onerror = () => reject(new Error("Failed to load Google Maps script"));
    document.head.appendChild(script);
  });

  return loadPromise;
}

export async function importPlacesLibrary() {
  if (!window.google?.maps?.importLibrary) {
    throw new Error("Google Maps importLibrary is unavailable");
  }
  return (await window.google.maps.importLibrary("places")) as {
    PlaceAutocompleteElement: new (opts?: object) => HTMLElement & {
      placeholder?: string;
      value?: string;
      includedRegionCodes?: string[];
      includedPrimaryTypes?: string[];
    };
  };
}

export function parseAustralianPlace(place: GooglePlaceResult): ParsedAustralianPlace {
  const components = place.address_components ?? [];
  const find = (...types: string[]) =>
    components.find((c) => types.some((t) => c.types.includes(t)));

  const suburb =
    find("locality")?.long_name ??
    find("postal_town")?.long_name ??
    find("sublocality")?.long_name ??
    "";

  const state = find("administrative_area_level_1")?.short_name ?? "NSW";

  return {
    address: place.formatted_address ?? place.name ?? "",
    suburb,
    state,
    latitude: place.geometry?.location?.lat(),
    longitude: place.geometry?.location?.lng(),
  };
}

export function parseAustralianAddressComponents(
  formattedAddress: string,
  addressComponents: GoogleAddressComponent[] | undefined,
  location?: { lat: () => number; lng: () => number } | { lat: number; lng: number } | null
): ParsedAustralianPlace {
  const components = addressComponents ?? [];
  const find = (...types: string[]) =>
    components.find((c) => types.some((t) => c.types.includes(t)));

  const suburb =
    find("locality")?.longText ??
    find("postal_town")?.longText ??
    find("sublocality")?.longText ??
    "";

  const state = find("administrative_area_level_1")?.shortText ?? "NSW";

  let latitude: number | undefined;
  let longitude: number | undefined;

  if (location) {
    if (typeof (location as { lat: () => number }).lat === "function") {
      latitude = (location as { lat: () => number }).lat();
      longitude = (location as { lng: () => number }).lng();
    } else {
      latitude = (location as { lat: number }).lat;
      longitude = (location as { lng: number }).lng;
    }
  }

  return {
    address: formattedAddress,
    suburb,
    state,
    latitude,
    longitude,
  };
}
