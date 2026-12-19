"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import {
  Compass,
  Mountain,
  RotateCcw,
  Sun,
  Sunset,
  Moon,
  Clock,
  Layers,
  Car,
} from "lucide-react";
import {
  ALMATY_CONFIG,
  PLACE_CATEGORIES,
} from "@coolplaces/database/city";
import type { SerializedPlace, SerializedRoute } from "@coolplaces/database";
import {
  buildAlmatyCustomStyle,
  resolveAlmatyTimeOfDay,
  type TimeMode,
  type TimeOfDay,
} from "./almaty-style";
import { AlmatyLivingWorld } from "./almaty-living-world";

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

function applyMarkerVisualState(
  item: ManagedMarker,
  isSelected: boolean,
  isNight: boolean
) {
  const { el, pillEl, labelEl, place } = item;
  const meta = PLACE_CATEGORIES[place.category];

  el.style.zIndex = isSelected ? "45" : place.isPromoted ? "25" : "10";

  const ringStyle = isSelected
    ? isNight
      ? "0 0 0 4px rgba(251, 191, 36, 0.55), 0 0 22px rgba(251, 191, 36, 0.65)"
      : "0 0 0 4px rgba(79, 70, 229, 0.38), 0 12px 24px rgba(15,23,42,0.38)"
    : place.isPromoted
      ? "0 0 0 3px rgba(245, 158, 11, 0.55), 0 0 18px rgba(245,158,11,0.45)"
      : isNight
        ? "0 0 14px rgba(56, 189, 248, 0.35), 0 6px 14px rgba(0,0,0,0.45)"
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

export function CityMap({
  places,
  selectedPlaceId,
  onSelectPlace,
  onClearSelection,
  activeRoute,
  onBoundsChange,
}: CityMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const worldRef = useRef<AlmatyLivingWorld | null>(null);
  const markersMapRef = useRef<Map<string, ManagedMarker>>(new Map());
  const routeMarkersRef = useRef<maplibregl.Marker[]>([]);

  const [is3D, setIs3D] = useState<boolean>(true);
  const [timeMode, setTimeMode] = useState<TimeMode>("auto");
  const [photoMode, setPhotoMode] = useState<boolean>(false);
  const [livingTraffic, setLivingTraffic] = useState<boolean>(true);
  const [mapLoaded, setMapLoaded] = useState<boolean>(false);

  const resolvedTime: TimeOfDay = useMemo(
    () => resolveAlmatyTimeOfDay(timeMode),
    [timeMode]
  );
  const isNight = resolvedTime === "night";

  const onSelectPlaceRef = useRef(onSelectPlace);
  onSelectPlaceRef.current = onSelectPlace;

  const onClearSelectionRef = useRef(onClearSelection);
  onClearSelectionRef.current = onClearSelection;

  const selectedPlaceIdRef = useRef(selectedPlaceId);
  selectedPlaceIdRef.current = selectedPlaceId;

  const activeRouteRef = useRef(activeRoute);
  activeRouteRef.current = activeRoute;

  const resolvedTimeRef = useRef(resolvedTime);
  resolvedTimeRef.current = resolvedTime;

  const livingTrafficRef = useRef(livingTraffic);
  livingTrafficRef.current = livingTraffic;

  const isFirstStyleMountRef = useRef(true);

  const renderRouteOnMap = useCallback((map: maplibregl.Map, route: SerializedRoute | null) => {
    const sourceId = "active-walking-route";
    const layerGlowId = "active-walking-route-glow";
    const layerLineId = "active-walking-route-line";

    routeMarkersRef.current.forEach((m) => m.remove());
    routeMarkersRef.current = [];

    if (map.getLayer(layerLineId)) map.removeLayer(layerLineId);
    if (map.getLayer(layerGlowId)) map.removeLayer(layerGlowId);
    if (map.getSource(sourceId)) map.removeSource(sourceId);

    if (!route || route.stops.length < 2) return;

    const coordinates = route.stops.map((s) => [s.place.lng, s.place.lat]);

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
      layout: { "line-join": "round", "line-cap": "round" },
      paint: {
        "line-color": resolvedTimeRef.current === "night" ? "#38bdf8" : "#0f172a",
        "line-width": 10,
        "line-opacity": resolvedTimeRef.current === "night" ? 0.35 : 0.18,
      },
    });

    map.addLayer({
      id: layerLineId,
      type: "line",
      source: sourceId,
      layout: { "line-join": "round", "line-cap": "round" },
      paint: {
        "line-color": resolvedTimeRef.current === "night" ? "#38bdf8" : "#2563eb",
        "line-width": 4,
        "line-dasharray": [2, 1.5],
      },
    });

    for (const stop of route.stops) {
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
          box-shadow: 0 4px 10px rgba(15,23,42,0.35);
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
    map.fitBounds(bounds, { padding: 80, duration: 900 });
  }, []);

  // Initialize MapLibre GL with our 100% custom Almaty 3D world style
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialStyle = buildAlmatyCustomStyle(
      resolvedTimeRef.current,
      false
    );

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: initialStyle,
      center: [ALMATY_CONFIG.center.lng, ALMATY_CONFIG.center.lat],
      zoom: 13.4,
      pitch: 52,
      bearing: -15,
      maxPitch: 70,
      canvasContextAttributes: { antialias: true },
    });

    map.addControl(
      new maplibregl.NavigationControl({ visualizePitch: true }),
      "bottom-right"
    );

    const world = new AlmatyLivingWorld(map);
    worldRef.current = world;

    const emitBounds = () => {
      if (!onBoundsChange) return;
      const b = map.getBounds();
      onBoundsChange([b.getWest(), b.getSouth(), b.getEast(), b.getNorth()]);
    };

    const mountDynamicLayers = () => {
      world.mountLayers(resolvedTimeRef.current);
      world.setEnabled(livingTrafficRef.current);
      if (livingTrafficRef.current) {
        world.start();
      }
      if (activeRouteRef.current) {
        renderRouteOnMap(map, activeRouteRef.current);
      }
    };

    map.on("load", () => {
      setMapLoaded(true);
      emitBounds();
    });

    map.on("style.load", () => {
      mountDynamicLayers();
    });

    map.on("moveend", emitBounds);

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
      world.stop();
      markersStore.forEach((m) => m.marker.remove());
      markersStore.clear();
      routeMarkersRef.current.forEach((m) => m.remove());
      map.remove();
      mapRef.current = null;
      worldRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Dynamically switch between Day / Sunset / Night and 3D-World / Photo-3D
  useEffect(() => {
    if (isFirstStyleMountRef.current) {
      isFirstStyleMountRef.current = false;
      return;
    }
    const map = mapRef.current;
    if (!map) return;

    map.setStyle(buildAlmatyCustomStyle(resolvedTime, photoMode));

    for (const [id, item] of markersMapRef.current.entries()) {
      applyMarkerVisualState(
        item,
        id === selectedPlaceIdRef.current,
        resolvedTime === "night"
      );
    }
  }, [resolvedTime, photoMode]);

  // Toggle living traffic & pedestrians without rebuilding style
  useEffect(() => {
    if (worldRef.current) {
      worldRef.current.setEnabled(livingTraffic);
    }
  }, [livingTraffic]);

  // Sync markers with `places` list
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;

    const nextIds = new Set(places.map((p) => p.id));

    for (const [id, item] of markersMapRef.current.entries()) {
      if (!nextIds.has(id)) {
        item.marker.remove();
        markersMapRef.current.delete(id);
      }
    }

    for (const place of places) {
      const existing = markersMapRef.current.get(place.id);
      if (existing) {
        existing.place = place;
        existing.marker.setLngLat([place.lng, place.lat]);
        existing.labelEl.textContent = place.title;
        applyMarkerVisualState(
          existing,
          place.id === selectedPlaceIdRef.current,
          resolvedTimeRef.current === "night"
        );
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
      pillEl.style.transition =
        "transform 160ms ease, background 160ms ease, box-shadow 160ms ease";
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

      applyMarkerVisualState(
        managed,
        place.id === selectedPlaceIdRef.current,
        resolvedTimeRef.current === "night"
      );
      markersMapRef.current.set(place.id, managed);
    }
  }, [places, mapLoaded]);

  // Update visual selection state in-place & flyTo with smart padding
  useEffect(() => {
    for (const [id, item] of markersMapRef.current.entries()) {
      applyMarkerVisualState(
        item,
        id === selectedPlaceId,
        resolvedTimeRef.current === "night"
      );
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
      zoom: Math.max(map.getZoom(), 14.5),
      pitch: is3D ? 55 : 0,
      padding: { left: leftPadding, right: 24, top: 24, bottom: 24 },
      duration: 800,
      essential: true,
    });
  }, [selectedPlaceId, mapLoaded, is3D]);

  // Sync active walking route
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    renderRouteOnMap(map, activeRoute);
  }, [activeRoute, mapLoaded, renderRouteOnMap]);

  const handleToggle3D = () => {
    const map = mapRef.current;
    const next = !is3D;
    setIs3D(next);
    if (map) {
      map.easeTo({
        pitch: next ? 52 : 0,
        bearing: next ? -15 : 0,
        duration: 600,
      });
    }
  };

  const handleResetAlmaty = () => {
    const map = mapRef.current;
    if (!map) return;
    map.flyTo({
      center: [ALMATY_CONFIG.center.lng, ALMATY_CONFIG.center.lat],
      zoom: 13.4,
      pitch: is3D ? 52 : 0,
      bearing: -15,
      padding: { left: 0, right: 0, top: 0, bottom: 0 },
      duration: 850,
    });
  };

  return (
    <div
      className={`relative h-full w-full overflow-hidden ${
        isNight ? "bg-slate-950" : "bg-slate-200"
      }`}
    >
      <div ref={containerRef} className="h-full w-full" />

      {/* Top-right Game-HUD Map Controls */}
      <div
        data-map-controls="true"
        className="absolute right-3 top-3 z-20 flex flex-col items-end gap-2"
      >
        {/* Time-of-day selector: Auto / Day / Sunset / Night */}
        <div className="flex items-center gap-0.5 rounded-xl bg-slate-950/85 backdrop-blur-md p-1 shadow-lg border border-white/15 text-[11px] font-semibold">
          {(
            [
              { id: "auto", label: "Авто", icon: Clock },
              { id: "day", label: "День", icon: Sun },
              { id: "sunset", label: "Закат", icon: Sunset },
              { id: "night", label: "Ночь", icon: Moon },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = timeMode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTimeMode(item.id)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition ${
                  active
                    ? item.id === "night"
                      ? "bg-indigo-500 text-white shadow-xs"
                      : item.id === "sunset"
                        ? "bg-amber-500 text-slate-950 shadow-xs"
                        : "bg-white text-slate-900 shadow-xs"
                    : "text-slate-300 hover:text-white hover:bg-white/10"
                }`}
                title={`Режим времени суток: ${item.label}`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Visual mode & Living traffic row */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPhotoMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold shadow-md border transition ${
              photoMode
                ? "bg-emerald-600 text-white border-emerald-500"
                : "bg-white/95 text-slate-800 border-slate-200 hover:bg-white"
            }`}
            title="Переключить стилизованный 3D-мир и фото-спутник"
          >
            <Layers className="w-3.5 h-3.5" />
            {photoMode ? "Фото-3D" : "3D Мир"}
          </button>

          <button
            type="button"
            onClick={() => setLivingTraffic((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold shadow-md border transition ${
              livingTraffic
                ? "bg-amber-500 text-slate-950 border-amber-400"
                : "bg-white/95 text-slate-700 border-slate-200 hover:bg-white"
            }`}
            title="Включить или выключить движение машин и пешеходов"
          >
            <Car className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Живой город</span>
          </button>
        </div>

        {/* Camera controls row */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleResetAlmaty}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/95 backdrop-blur-xs px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-md border border-slate-200 hover:bg-white transition"
            title="Вернуться к обзору центра Алматы"
          >
            <RotateCcw className="w-3.5 h-3.5 text-indigo-600" />
            Центр
          </button>

          <button
            type="button"
            onClick={handleToggle3D}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold shadow-md border transition ${
              is3D
                ? "bg-slate-900 text-white border-slate-700"
                : "bg-white/95 text-slate-800 border-slate-200 hover:bg-white"
            }`}
            title="Переключить 3D-наклон с видом на горы Алатау"
          >
            <Mountain className="w-3.5 h-3.5" />
            {is3D ? "3D" : "2D"}
          </button>
        </div>
      </div>

      {/* Bottom-left live status badge */}
      <div
        className={`hidden sm:flex absolute left-3 bottom-3 z-10 items-center gap-2 rounded-2xl backdrop-blur-md px-3 py-1.5 text-[11px] font-medium shadow-md border pointer-events-none ${
          isNight
            ? "bg-slate-950/85 text-slate-200 border-white/15"
            : "bg-white/92 text-slate-600 border-slate-200"
        }`}
      >
        <Compass className="w-3.5 h-3.5 text-indigo-500" />
        <span>
          Алматы 3D ·{" "}
          {resolvedTime === "night"
            ? "Ночные огни"
            : resolvedTime === "sunset"
              ? "Золотой закат"
              : "Дневной свет"}
        </span>
        <span className="opacity-35">|</span>
        <span className="inline-flex items-center gap-1 text-amber-500 font-semibold">
          ★ Промо
        </span>
      </div>
    </div>
  );
}
