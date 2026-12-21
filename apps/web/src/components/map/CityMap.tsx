"use client";

import dynamic from "next/dynamic";
import type { SerializedPlace, SerializedRoute } from "@coolplaces/database";

export interface CityMapProps {
  places: SerializedPlace[];
  selectedPlaceId: string | null;
  onSelectPlace: (place: SerializedPlace) => void;
  onClearSelection: () => void;
  activeRoute: SerializedRoute | null;
  onBoundsChange?: (bbox: [number, number, number, number]) => void;
  theme?: "light" | "dark";
}

const DynamicMapboxCityMap = dynamic(
  () => import("./MapboxCityMap").then((m) => m.MapboxCityMap),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full flex items-center justify-center bg-slate-100 dark:bg-slate-950 text-xs font-medium text-slate-500 dark:text-slate-400">
        Загрузка 3D-карты Алматы...
      </div>
    ),
  }
);

const DynamicMapLibreCityMap = dynamic(
  () => import("./MapLibreCityMap").then((m) => m.MapLibreCityMap),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full flex items-center justify-center bg-slate-100 dark:bg-slate-950 text-xs font-medium text-slate-500 dark:text-slate-400">
        Загрузка карты Алматы...
      </div>
    ),
  }
);

export function CityMap(props: CityMapProps) {
  const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN?.trim() || "";
  if (mapboxToken.startsWith("pk.")) {
    return <DynamicMapboxCityMap {...props} accessToken={mapboxToken} />;
  }
  return <DynamicMapLibreCityMap {...props} />;
}
