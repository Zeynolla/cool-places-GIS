"use client";

import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import { Compass, Mountain, RotateCcw, Plus, Minus } from "lucide-react";
import {
  ALMATY_CONFIG,
  PLACE_CATEGORIES,
} from "@coolplaces/database/city";
import type { SerializedPlace, SerializedRoute } from "@coolplaces/database";
import { MapboxCityMap } from "./MapboxCityMap";

interface CityMapProps {
  places: SerializedPlace[];
  selectedPlaceId: string | null;
  onSelectPlace: (place: SerializedPlace) => void;
  onClearSelection: () => void;
  activeRoute: SerializedRoute | null;
  onBoundsChange?: (bbox: [number, number, number, number]) => void;
}

const CATEGORY_EMOJI: Record<string, string> = {
  EVENT: "🎭",
  VENUE: "☕",
  SCENIC: "🏔️",
  LANDMARK: "🏛️",
};

interface ManagedMarker {
  marker: maplibregl.Marker;
  el: HTMLButtonElement;
  pillEl: HTMLDivElement;
  labelEl: HTMLSpanElement;
  place: SerializedPlace;
}

function applyMarkerVisualState(item: ManagedMarker, isSelected: boolean) {
  const { el, pillEl, labelEl, place } = item;
  const meta = PLACE_CATEGORIES[place.category];

  el.style.zIndex = isSelected ? "45" : place.isPromoted ? "25" : "10";

  const ringStyle = isSelected
    ? "0 0 0 4px rgba(79, 70, 229, 0.38), 0 12px 24px rgba(15,23,42,0.38)"
    : place.isPromoted
      ? "0 0 0 3px rgba(245, 158, 11, 0.45), 0 8px 18px rgba(15,23,42,0.25)"
      : "0 6px 14px rgba(15,23,42,0.22)";

  pillEl.style.background = isSelected
    ? "#0f172a"
    : place.isPromoted
      ? "linear-gradient(135deg, #f59e0b, #ea580c)"
      : meta.color;
  pillEl.style.padding = isSelected ? "6px 12px" : "5px 9px";
  pillEl.style.boxShadow = ringStyle;
  pillEl.style.transform = isSelected ? "scale(1.12)" : "scale(1)";
  labelEl.style.maxWidth = isSelected ? "175px" : "115px";
}

export function CityMap(props: CityMapProps) {
  const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN?.trim() || "";
  if (mapboxToken.startsWith("pk.")) {
    return <MapboxCityMap {...props} accessToken={mapboxToken} />;
  }
  return <MapLibreFallbackCityMap {...props} />;
}

function MapLibreFallbackCityMap({
  places,
  selectedPlaceId,
  onSelectPlace,
  onClearSelection,
  activeRoute,
  onBoundsChange,
}: CityMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersMapRef = useRef<Map<string, ManagedMarker>>(new Map());
  const routeMarkersRef = useRef<maplibregl.Marker[]>([]);
  const [is3D, setIs3D] = useState<boolean>(true);
  const [mapLoaded, setMapLoaded] = useState<boolean>(false);

  const onSelectPlaceRef = useRef(onSelectPlace);
  onSelectPlaceRef.current = onSelectPlace;

  const onClearSelectionRef = useRef(onClearSelection);
  onClearSelectionRef.current = onClearSelection;

  const selectedPlaceIdRef = useRef(selectedPlaceId);
  selectedPlaceIdRef.current = selectedPlaceId;

  const is3DRef = useRef(is3D);
  is3DRef.current = is3D;

  // Initialize MapLibre GL
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: ALMATY_CONFIG.mapStyleUrl,
      center: [ALMATY_CONFIG.center.lng, ALMATY_CONFIG.center.lat],
      zoom: ALMATY_CONFIG.defaultZoom,
      pitch: ALMATY_CONFIG.defaultPitch,
      bearing: -8,
      maxPitch: 65,
    });

    const emitBounds = () => {
      if (!onBoundsChange) return;
      const b = map.getBounds();
      onBoundsChange([b.getWest(), b.getSouth(), b.getEast(), b.getNorth()]);
    };

    map.on("load", () => {
      setMapLoaded(true);
      emitBounds();
    });

    map.on("moveend", emitBounds);

    // Clicking anywhere on the map outside a marker closes the active place
    map.on("click", (e) => {
      const target = e.originalEvent?.target as HTMLElement | null;
      if (target?.closest("[data-place-marker]")) {
        return;
      }
      if (selectedPlaceIdRef.current) {
        onClearSelectionRef.current();
      }
    });

    mapRef.current = map;

    const markersStore = markersMapRef.current;

    return () => {
      markersStore.forEach((m) => m.marker.remove());
      markersStore.clear();
      routeMarkersRef.current.forEach((m) => m.remove());
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync markers with `places` list without destroying DOM nodes on selection changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;

    const nextIds = new Set(places.map((p) => p.id));

    // Remove markers no longer in filtered list
    for (const [id, item] of markersMapRef.current.entries()) {
      if (!nextIds.has(id)) {
        item.marker.remove();
        markersMapRef.current.delete(id);
      }
    }

    // Add or update markers
    for (const place of places) {
      const existing = markersMapRef.current.get(place.id);
      if (existing) {
        existing.place = place;
        existing.marker.setLngLat([place.lng, place.lat]);
        existing.labelEl.textContent = place.title;
        applyMarkerVisualState(existing, place.id === selectedPlaceIdRef.current);
        continue;
      }

      const el = document.createElement("button");
      el.type = "button";
      el.setAttribute("aria-label", place.title);
      el.setAttribute("data-place-marker", place.id);
      el.setAttribute("data-place-trigger", place.id);
      el.style.cursor = "pointer";
      el.style.background = "transparent";
      el.style.border = "none";
      el.style.padding = "0";

      const pillEl = document.createElement("div");
      pillEl.style.position = "relative";
      pillEl.style.display = "flex";
      pillEl.style.alignItems = "center";
      pillEl.style.gap = "5px";
      pillEl.style.color = "#ffffff";
      pillEl.style.border = "2.5px solid #ffffff";
      pillEl.style.borderRadius = "9999px";
      pillEl.style.transition = "transform 160ms ease, background 160ms ease, box-shadow 160ms ease";
      pillEl.style.fontFamily = "Inter, system-ui, sans-serif";
      pillEl.style.whiteSpace = "nowrap";

      const emojiEl = document.createElement("span");
      emojiEl.style.fontSize = "13px";
      emojiEl.style.lineHeight = "1";
      emojiEl.textContent = CATEGORY_EMOJI[place.category] ?? "📍";

      const labelEl = document.createElement("span");
      labelEl.style.fontSize = "11px";
      labelEl.style.fontWeight = "700";
      labelEl.style.overflow = "hidden";
      labelEl.style.textOverflow = "ellipsis";
      labelEl.textContent = place.title;

      pillEl.appendChild(emojiEl);
      pillEl.appendChild(labelEl);

      if (place.isPromoted) {
        const badgeEl = document.createElement("span");
        badgeEl.style.position = "absolute";
        badgeEl.style.top = "-7px";
        badgeEl.style.right = "-7px";
        badgeEl.style.borderRadius = "999px";
        badgeEl.style.fontSize = "9px";
        badgeEl.style.fontWeight = "800";
        badgeEl.style.padding = "0 5px";
        badgeEl.style.lineHeight = "14px";
        badgeEl.style.background = "#fef3c7";
        badgeEl.style.color = "#b45309";
        badgeEl.style.border = "1.5px solid #f59e0b";
        badgeEl.textContent = "★";
        pillEl.appendChild(badgeEl);
      }

      el.appendChild(pillEl);

      const managed: ManagedMarker = {
        marker: new maplibregl.Marker({ element: el, anchor: "center" })
          .setLngLat([place.lng, place.lat])
          .addTo(map),
        el,
        pillEl,
        labelEl,
        place,
      };

      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        onSelectPlaceRef.current(managed.place);
      });

      applyMarkerVisualState(managed, place.id === selectedPlaceIdRef.current);
      markersMapRef.current.set(place.id, managed);
    }
  }, [places, mapLoaded]);

  // Update visual selection state in-place & flyTo when `selectedPlaceId` changes
  useEffect(() => {
    for (const [id, item] of markersMapRef.current.entries()) {
      applyMarkerVisualState(item, id === selectedPlaceId);
    }

    const map = mapRef.current;
    if (!map || !mapLoaded) return;

    if (!selectedPlaceId) {
      map.easeTo({
        padding: { left: 0, right: 0, top: 0, bottom: 0 },
        duration: 350,
      });
      return;
    }

    const target = markersMapRef.current.get(selectedPlaceId)?.place;
    if (!target) return;

    const leftPadding =
      typeof window !== "undefined" && window.innerWidth >= 768 ? 410 : 0;

    map.flyTo({
      center: [target.lng, target.lat],
      zoom: Math.max(map.getZoom(), 14.2),
      pitch: is3DRef.current ? 45 : 0,
      padding: { left: leftPadding, right: 24, top: 24, bottom: 24 },
      duration: 750,
      essential: true,
    });
  }, [selectedPlaceId, mapLoaded]);

  // Render active walking route polyline + numbered stop badges
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;

    const sourceId = "active-walking-route";
    const layerGlowId = "active-walking-route-glow";
    const layerLineId = "active-walking-route-line";

    routeMarkersRef.current.forEach((m) => m.remove());
    routeMarkersRef.current = [];

    if (map.getLayer(layerLineId)) map.removeLayer(layerLineId);
    if (map.getLayer(layerGlowId)) map.removeLayer(layerGlowId);
    if (map.getSource(sourceId)) map.removeSource(sourceId);

    if (!activeRoute || activeRoute.stops.length < 2) return;

    const coordinates = activeRoute.stops.map((s) => [
      s.place.lng,
      s.place.lat,
    ]);

    map.addSource(sourceId, {
      type: "geojson",
      data: {
        type: "Feature",
        properties: {},
        geometry: {
          type: "LineString",
          coordinates,
        },
      },
    });

    map.addLayer({
      id: layerGlowId,
      type: "line",
      source: sourceId,
      layout: {
        "line-join": "round",
        "line-cap": "round",
      },
      paint: {
        "line-color": "#0f172a",
        "line-width": 9,
        "line-opacity": 0.18,
      },
    });

    map.addLayer({
      id: layerLineId,
      type: "line",
      source: sourceId,
      layout: {
        "line-join": "round",
        "line-cap": "round",
      },
      paint: {
        "line-color": "#2563eb",
        "line-width": 4,
        "line-dasharray": [2, 1.5],
      },
    });

    for (const stop of activeRoute.stops) {
      const stopEl = document.createElement("div");
      stopEl.innerHTML = `
        <div style="
          width: 24px;
          height: 24px;
          border-radius: 9999px;
          background: #2563eb;
          color: #fff;
          font-size: 11px;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid #fff;
          box-shadow: 0 4px 10px rgba(15,23,42,0.28);
          transform: translate(0, -24px);
          pointer-events: none;
        ">${stop.orderIndex}</div>
      `;
      const m = new maplibregl.Marker({ element: stopEl })
        .setLngLat([stop.place.lng, stop.place.lat])
        .addTo(map);
      routeMarkersRef.current.push(m);
    }

    const bounds = new maplibregl.LngLatBounds(
      coordinates[0] as [number, number],
      coordinates[0] as [number, number]
    );
    for (const coord of coordinates) {
      bounds.extend(coord as [number, number]);
    }
    map.fitBounds(bounds, { padding: 80, duration: 950 });
  }, [activeRoute, mapLoaded]);

  const handleToggle3D = () => {
    const map = mapRef.current;
    const next = !is3D;
    setIs3D(next);
    if (map) {
      map.easeTo({
        pitch: next ? 50 : 0,
        bearing: next ? -12 : 0,
        duration: 550,
        essential: true,
      });
    }
  };

  const handleResetAlmaty = () => {
    const map = mapRef.current;
    if (!map) return;
    if (selectedPlaceIdRef.current) {
      onClearSelectionRef.current();
    }
    map.flyTo({
      center: [ALMATY_CONFIG.center.lng, ALMATY_CONFIG.center.lat],
      zoom: 13.0,
      pitch: is3DRef.current ? map.getPitch() : 0,
      bearing: 0,
      padding: { left: 0, right: 0, top: 0, bottom: 0 },
      duration: 750,
      essential: true,
    });
  };

  const handleZoomIn = () => {
    mapRef.current?.zoomIn({ duration: 250 });
  };

  const handleZoomOut = () => {
    mapRef.current?.zoomOut({ duration: 250 });
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-slate-200">
      <div ref={containerRef} className="h-full w-full" />

      {/* Top-right floating map controls */}
      <div
        data-map-controls="true"
        className="absolute right-3 top-3 z-20 flex flex-col items-end gap-2"
      >
        <button
          type="button"
          onClick={handleResetAlmaty}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white/95 backdrop-blur-xs px-3 py-2 text-xs font-semibold text-slate-800 shadow-md border border-slate-200 hover:bg-white transition"
          title="Вернуться к обзору центра Алматы"
        >
          <RotateCcw className="w-3.5 h-3.5 text-indigo-600" />
          Центр Алматы
        </button>

        <button
          type="button"
          onClick={handleToggle3D}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold shadow-md border transition ${
            is3D
              ? "bg-slate-900 text-white border-slate-900"
              : "bg-white/95 text-slate-800 border-slate-200 hover:bg-white"
          }`}
          title="Переключить 3D-наклон с видом на предгорья Алатау"
        >
          <Mountain className="w-3.5 h-3.5" />
          {is3D ? "3D Панорама" : "2D Карта"}
        </button>

        <div className="flex flex-col rounded-xl bg-white/95 backdrop-blur-xs shadow-md border border-slate-200 overflow-hidden">
          <button
            type="button"
            onClick={handleZoomIn}
            className="p-2.5 text-slate-800 hover:bg-slate-100 transition border-b border-slate-200"
            title="Приблизить"
            aria-label="Приблизить карту"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            className="p-2.5 text-slate-800 hover:bg-slate-100 transition"
            title="Отдалить"
            aria-label="Отдалить карту"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom-left legend */}
      <div className="hidden sm:flex absolute left-3 bottom-3 z-10 items-center gap-2 rounded-2xl bg-white/92 backdrop-blur-xs px-3 py-1.5 text-[11px] font-medium text-slate-600 shadow-md border border-slate-200 pointer-events-none">
        <Compass className="w-3.5 h-3.5 text-slate-400" />
        <span>Алматы · OpenFreeMap / OSM</span>
        <span className="text-slate-300">|</span>
        <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
          ★ Промо
        </span>
      </div>
    </div>
  );
}
