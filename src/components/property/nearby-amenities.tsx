import {
  Bus,
  GraduationCap,
  ShoppingBag,
  Trees,
  UtensilsCrossed,
  FerrisWheel,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AreaContext, NearbyPlace } from "@/lib/validations/schemas";

const CATEGORY_META = {
  schools: { title: "Schools", icon: GraduationCap },
  restaurants: { title: "Restaurants & cafes", icon: UtensilsCrossed },
  playgrounds: { title: "Playgrounds", icon: FerrisWheel },
  parks: { title: "Parks", icon: Trees },
  transport: { title: "Transport", icon: Bus },
  shopping: { title: "Shopping", icon: ShoppingBag },
} as const;

type NearbyAmenitiesProps = {
  nearby: AreaContext["nearby"];
};

function AmenityList({ places }: { places: NearbyPlace[] }) {
  if (places.length === 0) {
    return <p className="text-sm text-muted-foreground">No results within 2.5 km</p>;
  }

  return (
    <ul className="space-y-2">
      {places.map((place) => (
        <li key={`${place.name}-${place.distanceKm}`} className="text-sm">
          <span className="font-medium">{place.name}</span>
          <span className="text-muted-foreground">
            {" "}
            · {place.distanceKm} km
            {place.rating != null ? ` · ★ ${place.rating.toFixed(1)}` : ""}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function NearbyAmenities({ nearby }: NearbyAmenitiesProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {(Object.keys(CATEGORY_META) as (keyof typeof CATEGORY_META)[]).map(
        (key) => {
          const meta = CATEGORY_META[key];
          const Icon = meta.icon;
          return (
            <Card key={key}>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Icon className="h-4 w-4" />
                  {meta.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <AmenityList places={nearby[key]} />
              </CardContent>
            </Card>
          );
        }
      )}
    </div>
  );
}
