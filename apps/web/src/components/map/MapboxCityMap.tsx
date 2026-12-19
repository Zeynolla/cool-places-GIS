"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Map as MapboxMap, Marker as MapboxMarker } from "mapbox-gl";
import {
  Compass,
  Mountain,
  RotateCcw,
  Plus,
  Minus,
  Sun,
  Sunrise,
  Sunset,
  Moon,
  Clock,
  Layers,
} from "lucide-react";
import { ALMATY_CONFIG, PLACE_CATEGORIES } from "@coolplaces/database/city";
import type { SerializedPlace, SerializedRoute } from "@coolplaces/database";

export interface MapboxCityMapProps {
  accessToken: string;
  places: SerializedPlace[];
  selectedPlaceId: string | null;
  onSelectPlace: (place: SerializedPlace) => void;
  onClearSelection: () => void;
  activeRoute: SerializedRoute | null;
  onBoundsChange?: (bbox: [number, number, number, number]) => void;
}

type LightPreset = "dawn" | "day" | "dusk" | "night";
type LightMode = "auto" | LightPreset;

const CATEGORY_EMOJI: Record<string, string> = {
  EVENT: "🎭",
  VENUE: "☕",
  SCENIC: "🏔️",
  LANDMARK: "🏛️",
};

function resolveAlmatyLightPreset(mode: LightMode): LightPreset {
  if (mode !== "auto") return mode;
  try {
    const hourStr = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      hour12: false,
      timeZone: "Asia/Almaty",
    }).format(new Date());
    const hour = Number(hourStr);
    if (hour >= 5 && hour < 8) return "dawn";
    if (hour >= 8 && hour < 19) return "day";
    if (hour >= 19 && hour < 21) return "dusk";
    return "night";
  } catch {
    return "day";
  }
}

const MAPBOX_GL_VERSION = "3.12.0";

type MapboxGlNamespace = typeof import("mapbox-gl").default;

declare global {
  interface Window {
    mapboxgl?: MapboxGlNamespace;
  }
}

let mapboxCdnPromise: Promise<MapboxGlNamespace> | null = null;

function loadMapboxGlFromCdn(): Promise<MapboxGlNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Window is undefined"));
  }
  if (window.mapboxgl) {
    return Promise.resolve(window.mapboxgl);
  }
  if (mapboxCdnPromise) {
    return mapboxCdnPromise;
  }

  mapboxCdnPromise = new Promise<MapboxGlNamespace>((resolve, reject) => {
    const cssId = "mapbox-gl-cdn-css";
    if (!document.getElementById(cssId)) {
      const link = document.createElement("link");
      link.id = cssId;
      link.rel = "stylesheet";
      link.href = `https://api.mapbox.com/mapbox-gl-js/v${MAPBOX_GL_VERSION}/mapbox-gl.css`;
      document.head.appendChild(link);
    }

    const script = document.createElement("script");
    script.src = `https://api.mapbox.com/mapbox-gl-js/v${MAPBOX_GL_VERSION}/mapbox-gl.js`;
    script.async = true;
    script.onload = () => {
      if (window.mapboxgl) {
        resolve(window.mapboxgl);
      } else {
        reject(new Error("Mapbox GL JS loaded without window.mapboxgl"));
      }
    };
    script.onerror = () =>
      reject(new Error("Не удалось загрузить Mapbox GL JS с CDN Mapbox"));
    document.head.appendChild(script);
  });

  return mapboxCdnPromise;
}

interface ManagedMarker {
  marker: MapboxMarker;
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
      ? "0 0 0 4px rgba(251, 191, 36, 0.55), 0 0 22px rgba(251, 191, 36, 0.6)"
      : "0 0 0 4px rgba(79, 70, 229, 0.38), 0 12px 24px rgba(15,23,42,0.38)"
    : place.isPromoted
      ? "0 0 0 3px rgba(245, 158, 11, 0.5), 0 8px 18px rgba(15,23,42,0.28)"
      : "0 6px 14px rgba(15,23,42,0.25)";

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

export function MapboxCityMap({
  accessToken,
  places,
  selectedPlaceId,
  onSelectPlace,
  onClearSelection,
  activeRoute,
  onBoundsChange,
}: MapboxCityMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapboxNsRef = useRef<MapboxGlNamespace | null>(null);
  const mapRef = useRef<MapboxMap | null>(null);
  const markersMapRef = useRef<Map<string, ManagedMarker>>(new Map());
  const routeMarkersRef = useRef<MapboxMarker[]>([]);

  const [is3D, setIs3D] = useState<boolean>(true);
  const [lightMode, setLightMode] = useState<LightMode>("day");
  const [satelliteMode, setSatelliteMode] = useState<boolean>(false);
  const [mapLoaded, setMapLoaded] = useState<boolean>(false);
  const [mapError, setMapError] = useState<string | null>(null);

  const resolvedPreset: LightPreset = useMemo(
    () => resolveAlmatyLightPreset(lightMode),
    [lightMode]
  );
  const isNight = resolvedPreset === "night";

  const onSelectPlaceRef = useRef(onSelectPlace);
  onSelectPlaceRef.current = onSelectPlace;

  const onClearSelectionRef = useRef(onClearSelection);
  onClearSelectionRef.current = onClearSelection;

  const selectedPlaceIdRef = useRef(selectedPlaceId);
  selectedPlaceIdRef.current = selectedPlaceId;

  const is3DRef = useRef(is3D);
  is3DRef.current = is3D;

  const resolvedPresetRef = useRef(resolvedPreset);
  resolvedPresetRef.current = resolvedPreset;

  const activeRouteRef = useRef(activeRoute);
  activeRouteRef.current = activeRoute;

  const isFirstStyleMountRef = useRef(true);

  const renderRouteOnMap = useCallback(
    (map: MapboxMap, route: SerializedRoute | null) => {
      const mb = mapboxNsRef.current;
      if (!mb) return;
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
          "line-color": "#0f172a",
          "line-width": 9,
          "line-opacity": 0.22,
        },
      });

      map.addLayer({
        id: layerLineId,
        type: "line",
        source: sourceId,
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#2563eb",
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
            box-shadow: 0 4px 10px rgba(15,23,42,0.28);
            transform: translate(0, -24px);
            pointer-events: none;
          ">${stop.orderIndex}</div>
        `;
        const m = new mb.Marker({ element: stopEl })
          .setLngLat([stop.place.lng, stop.place.lat])
          .addTo(map);
        routeMarkersRef.current.push(m);
      }

      const bounds = new mb.LngLatBounds(
        coordinates[0] as [number, number],
        coordinates[0] as [number, number]
      );
      for (const coord of coordinates) {
        bounds.extend(coord as [number, number]);
      }
      map.fitBounds(bounds, { padding: 80, duration: 900 });
    },
    []
  );

  // Initialize Mapbox GL JS v3 from official CDN (bypasses Next.js SWC worker minification)
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    let cancelled = false;
    const markersStore = markersMapRef.current;

    loadMapboxGlFromCdn()
      .then((mb) => {
        if (cancelled || !containerRef.current || mapRef.current) return;
        mapboxNsRef.current = mb;
        mb.accessToken = accessToken;

        const map = new mb.Map({
          accessToken,
          container: containerRef.current,
          style: "mapbox://styles/mapbox/standard",
          config: {
            basemap: {
              lightPreset: resolvedPresetRef.current,
              showPointOfInterestLabels: false,
            },
          },
          center: [ALMATY_CONFIG.center.lng, ALMATY_CONFIG.center.lat],
          zoom: 13.8,
          pitch: 50,
          bearing: -12,
          maxPitch: 75,
          antialias: true,
          language: "ru",
        });

        const emitBounds = () => {
          if (!onBoundsChange) return;
          const b = map.getBounds();
          if (!b) return;
          onBoundsChange([b.getWest(), b.getSouth(), b.getEast(), b.getNorth()]);
        };

        map.on("style.load", () => {
          try {
            map.setConfigProperty(
              "basemap",
              "lightPreset",
              resolvedPresetRef.current
            );
            map.setConfigProperty(
              "basemap",
              "showPointOfInterestLabels",
              false
            );
          } catch {
            // ignore during transition
          }
          if (activeRouteRef.current) {
            renderRouteOnMap(map, activeRouteRef.current);
          }
        });

        map.on("load", () => {
          map.resize();
          setMapLoaded(true);
          setMapError(null);
          emitBounds();
        });

        map.on("error", (e) => {
          const msg = e?.error?.message;
          if (msg) {
            console.error("[MapboxCityMap]", msg);
            setMapError(msg);
          }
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
      })
      .catch((err) => {
        if (!cancelled) {
          setMapError(err instanceof Error ? err.message : String(err));
        }
      });

    return () => {
      cancelled = true;
      markersStore.forEach((m) => m.marker.remove());
      markersStore.clear();
      routeMarkersRef.current.forEach((m) => m.remove());
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  // Switch between Mapbox Standard 3D and Mapbox Standard Satellite 3D
  useEffect(() => {
    if (isFirstStyleMountRef.current) {
      isFirstStyleMountRef.current = false;
      return;
    }
    const map = mapRef.current;
    if (!map) return;
    map.setStyle(
      satelliteMode
        ? "mapbox://styles/mapbox/standard-satellite"
        : "mapbox://styles/mapbox/standard"
    );
  }, [satelliteMode]);

  // Smoothly switch Mapbox Standard lighting preset without reloading style
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    try {
      map.setConfigProperty("basemap", "lightPreset", resolvedPreset);
    } catch {
      // ignore if style is transitioning
    }
    for (const [id, item] of markersMapRef.current.entries()) {
      applyMarkerVisualState(
        item,
        id === selectedPlaceIdRef.current,
        resolvedPreset === "night"
      );
    }
  }, [resolvedPreset, mapLoaded]);

  // Sync markers with `places` list
  useEffect(() => {
    const map = mapRef.current;
    const mb = mapboxNsRef.current;
    if (!map || !mb || !mapLoaded) return;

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
          resolvedPresetRef.current === "night"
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
        marker: new mb.Marker({ element: el, anchor: "center" })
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
        resolvedPresetRef.current === "night"
      );
      markersMapRef.current.set(place.id, managed);
    }
  }, [places, mapLoaded]);

  // Fly to selected place with smart left padding
  useEffect(() => {
    for (const [id, item] of markersMapRef.current.entries()) {
      applyMarkerVisualState(
        item,
        id === selectedPlaceId,
        resolvedPresetRef.current === "night"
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
      zoom: Math.max(map.getZoom(), 15.2),
      pitch: is3DRef.current ? 55 : 0,
      padding: { left: leftPadding, right: 24, top: 24, bottom: 24 },
      duration: 800,
      essential: true,
    });
  }, [selectedPlaceId, mapLoaded]);

  // Render active walking route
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
      zoom: 13.5,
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
    <div
      className={`relative h-full w-full overflow-hidden ${
        isNight ? "bg-slate-950" : "bg-slate-200"
      }`}
    >
      <div ref={containerRef} className="h-full w-full" />

      {mapError && (
        <div className="absolute left-3 top-3 z-30 max-w-sm rounded-xl bg-rose-950/90 text-rose-100 border border-rose-500/40 px-3.5 py-2.5 text-xs shadow-lg">
          <strong>Ошибка загрузки Mapbox:</strong> {mapError}
        </div>
      )}

      {/* Top-right floating map controls */}
      <div
        data-map-controls="true"
        className="absolute right-3 top-3 z-20 flex flex-col items-end gap-2"
      >
        {/* Lighting preset switcher */}
        <div className="flex items-center gap-0.5 rounded-xl bg-slate-950/85 backdrop-blur-md p-1 shadow-lg border border-white/15 text-[11px] font-semibold">
          {(
            [
              { id: "auto", label: "Авто", icon: Clock },
              { id: "dawn", label: "Утро", icon: Sunrise },
              { id: "day", label: "День", icon: Sun },
              { id: "dusk", label: "Закат", icon: Sunset },
              { id: "night", label: "Ночь", icon: Moon },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = lightMode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightMode(item.id)}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 transition ${
                  active
                    ? item.id === "night"
                      ? "bg-indigo-500 text-white shadow-xs"
                      : item.id === "dusk" || item.id === "dawn"
                        ? "bg-amber-500 text-slate-950 shadow-xs"
                        : "bg-white text-slate-900 shadow-xs"
                    : "text-slate-300 hover:text-white hover:bg-white/10"
                }`}
                title={`Освещение: ${item.label}`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setSatelliteMode((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold shadow-md border transition ${
            satelliteMode
              ? "bg-emerald-600 text-white border-emerald-500"
              : "bg-white/95 text-slate-800 border-slate-200 hover:bg-white"
          }`}
          title="Переключить 3D-карту и фотореалистичный Спутник 3D"
        >
          <Layers className="w-3.5 h-3.5" />
          {satelliteMode ? "Спутник 3D" : "3D Карта"}
        </button>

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
              ? "bg-slate-900 text-white border-slate-700"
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

      {/* Bottom-left badge */}
      <div
        className={`hidden sm:flex absolute left-3 bottom-3 z-10 items-center gap-2 rounded-2xl backdrop-blur-md px-3 py-1.5 text-[11px] font-medium shadow-md border pointer-events-none ${
          isNight
            ? "bg-slate-950/85 text-slate-200 border-white/15"
            : "bg-white/92 text-slate-600 border-slate-200"
        }`}
      >
        <Compass className="w-3.5 h-3.5 text-indigo-500" />
        <span>Алматы · Mapbox Standard 3D</span>
        <span className="opacity-35">|</span>
        <span className="inline-flex items-center gap-1 text-amber-500 font-semibold">
          ★ Промо
        </span>
      </div>
    </div>
  );
}
