import type { StyleSpecification } from "maplibre-gl";

export type TimeOfDay = "day" | "sunset" | "night";
export type TimeMode = "auto" | TimeOfDay;

export function resolveAlmatyTimeOfDay(mode: TimeMode): TimeOfDay {
  if (mode !== "auto") return mode;
  try {
    const almatyHourStr = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      hour12: false,
      timeZone: "Asia/Almaty",
    }).format(new Date());
    const hour = Number(almatyHourStr);
    if (hour >= 7 && hour < 17) return "day";
    if ((hour >= 17 && hour < 20) || (hour >= 5 && hour < 7)) return "sunset";
    return "night";
  } catch {
    return "day";
  }
}

interface ThemePalette {
  background: string;
  park: string;
  wood: string;
  water: string;
  waterGlow: string;
  residential: string;
  roadCasing: string;
  minorRoad: string;
  secondaryRoad: string;
  primaryRoad: string;
  motorway: string;
  roadGlowOuter: string;
  roadGlowInner: string;
  pedestrian: string;
  buildingLow: string;
  buildingMid: string;
  buildingHigh: string;
  buildingOpacity: number;
  labelColor: string;
  labelHalo: string;
  skyColor: string;
  horizonColor: string;
  fogColor: string;
  hillshadeShadow: string;
  hillshadeHighlight: string;
  lightColor: string;
  lightIntensity: number;
  lightPosition: [number, number, number];
  satelliteBrightnessMax: number;
  satelliteSaturation: number;
}

const PALETTES: Record<TimeOfDay, ThemePalette> = {
  day: {
    background: "#eef2eb",
    park: "#a6dfa0",
    wood: "#86cc86",
    water: "#5ec2f0",
    waterGlow: "#93d8f8",
    residential: "#e8ece4",
    roadCasing: "#cfd8e3",
    minorRoad: "#ffffff",
    secondaryRoad: "#fffbeb",
    primaryRoad: "#fef3c7",
    motorway: "#fde68a",
    roadGlowOuter: "rgba(255, 255, 255, 0)",
    roadGlowInner: "rgba(255, 255, 255, 0)",
    pedestrian: "#f3e8d2",
    buildingLow: "#e8e3d9",
    buildingMid: "#d7dfe8",
    buildingHigh: "#b6cbe3",
    buildingOpacity: 0.94,
    labelColor: "#1e293b",
    labelHalo: "#ffffff",
    skyColor: "#7dd3fc",
    horizonColor: "#e0f2fe",
    fogColor: "#f0f9ff",
    hillshadeShadow: "#4b6b58",
    hillshadeHighlight: "#fffef5",
    lightColor: "#fff8e8",
    lightIntensity: 0.55,
    lightPosition: [1.3, 155, 55],
    satelliteBrightnessMax: 1.0,
    satelliteSaturation: 0.15,
  },
  sunset: {
    background: "#2d2536",
    park: "#2f4a3f",
    wood: "#243d35",
    water: "#335c81",
    waterGlow: "#5c8ab5",
    residential: "#352c40",
    roadCasing: "#221a2b",
    minorRoad: "#5c4d6b",
    secondaryRoad: "#b46c49",
    primaryRoad: "#e38b4f",
    motorway: "#fbbf24",
    roadGlowOuter: "rgba(251, 146, 60, 0.25)",
    roadGlowInner: "rgba(253, 224, 71, 0.45)",
    pedestrian: "#7c5a50",
    buildingLow: "#534461",
    buildingMid: "#7d5b73",
    buildingHigh: "#d98b6c",
    buildingOpacity: 0.94,
    labelColor: "#fef3c7",
    labelHalo: "#1e1628",
    skyColor: "#312e81",
    horizonColor: "#fb923c",
    fogColor: "#fdba74",
    hillshadeShadow: "#1b1429",
    hillshadeHighlight: "#fdba74",
    lightColor: "#ffb86b",
    lightIntensity: 0.72,
    lightPosition: [1.6, 250, 72],
    satelliteBrightnessMax: 0.72,
    satelliteSaturation: -0.05,
  },
  night: {
    background: "#070c18",
    park: "#0c1f22",
    wood: "#08191c",
    water: "#0c2240",
    waterGlow: "#1d4ed8",
    residential: "#0c1324",
    roadCasing: "#050914",
    minorRoad: "#1e2c4a",
    secondaryRoad: "#b45309",
    primaryRoad: "#f59e0b",
    motorway: "#fde047",
    roadGlowOuter: "rgba(245, 158, 11, 0.32)",
    roadGlowInner: "rgba(254, 240, 138, 0.75)",
    pedestrian: "#3b2f4a",
    buildingLow: "#131d35",
    buildingMid: "#1e325c",
    buildingHigh: "#3b82f6",
    buildingOpacity: 0.95,
    labelColor: "#e2e8f0",
    labelHalo: "#060a14",
    skyColor: "#020617",
    horizonColor: "#1e1b4b",
    fogColor: "#0f172a",
    hillshadeShadow: "#020617",
    hillshadeHighlight: "#1e3a5f",
    lightColor: "#93c5fd",
    lightIntensity: 0.58,
    lightPosition: [1.4, 210, 62],
    satelliteBrightnessMax: 0.36,
    satelliteSaturation: -0.35,
  },
};

export function buildAlmatyCustomStyle(
  time: TimeOfDay,
  photoMode: boolean
): StyleSpecification {
  const p = PALETTES[time];
  const isNight = time === "night";
  const isGlowing = time === "night" || time === "sunset";

  const layers: StyleSpecification["layers"] = [
    {
      id: "almaty-bg",
      type: "background",
      paint: {
        "background-color": p.background,
      },
    },
  ];

  // Optional Photorealistic Satellite base layer
  if (photoMode) {
    layers.push({
      id: "almaty-satellite",
      type: "raster",
      source: "almaty-satellite",
      paint: {
        "raster-opacity": isNight ? 0.65 : 0.95,
        "raster-brightness-max": p.satelliteBrightnessMax,
        "raster-saturation": p.satelliteSaturation,
        "raster-contrast": isNight ? 0.25 : 0.08,
      },
    });
  } else {
    // Custom stylized game-world landcover
    layers.push(
      {
        id: "almaty-residential",
        type: "fill",
        source: "openmaptiles",
        "source-layer": "landuse",
        filter: ["in", "class", "residential", "suburb", "neighbourhood"],
        paint: {
          "fill-color": p.residential,
          "fill-opacity": 0.9,
        },
      },
      {
        id: "almaty-parks",
        type: "fill",
        source: "openmaptiles",
        "source-layer": "park",
        paint: {
          "fill-color": p.park,
          "fill-opacity": 0.92,
        },
      },
      {
        id: "almaty-landcover-wood",
        type: "fill",
        source: "openmaptiles",
        "source-layer": "landcover",
        filter: ["in", "class", "wood", "grass", "wetland"],
        paint: {
          "fill-color": p.wood,
          "fill-opacity": 0.78,
        },
      },
      {
        id: "almaty-mountain-hillshade",
        type: "hillshade",
        source: "almaty-dem-hillshade",
        paint: {
          "hillshade-exaggeration": isNight ? 0.45 : 0.65,
          "hillshade-shadow-color": p.hillshadeShadow,
          "hillshade-highlight-color": p.hillshadeHighlight,
          "hillshade-accent-color": p.hillshadeShadow,
        },
      }
    );
  }

  // Water & Mountain Rivers (Malaya & Bolshaya Almatinka, Lake Sairan)
  layers.push(
    {
      id: "almaty-water",
      type: "fill",
      source: "openmaptiles",
      "source-layer": "water",
      paint: {
        "fill-color": p.water,
        "fill-opacity": photoMode ? 0.45 : 0.95,
      },
    },
    {
      id: "almaty-waterway",
      type: "line",
      source: "openmaptiles",
      "source-layer": "waterway",
      paint: {
        "line-color": p.waterGlow,
        "line-width": ["interpolate", ["linear"], ["zoom"], 10, 1.2, 15, 4.5],
        "line-opacity": isNight ? 0.7 : 0.85,
      },
    }
  );

  // Vector road layers: drawn in stylized 3D World mode (and softly at night/sunset in Photo-3D)
  if (!photoMode) {
    // Pedestrian streets (Panfilov, Arbat, Terrenkur)
    layers.push({
      id: "almaty-pedestrian-roads",
      type: "line",
      source: "openmaptiles",
      "source-layer": "transportation",
      filter: ["in", "class", "path", "track", "pedestrian"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": isNight ? "#818cf8" : p.pedestrian,
        "line-width": ["interpolate", ["linear"], ["zoom"], 12, 1, 16, 4.5],
        "line-opacity": isNight ? 0.42 : 0.88,
      },
    });

    // Minor streets
    layers.push({
      id: "almaty-minor-roads",
      type: "line",
      source: "openmaptiles",
      "source-layer": "transportation",
      filter: ["in", "class", "minor", "service", "tertiary"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": p.minorRoad,
        "line-width": ["interpolate", ["linear"], ["zoom"], 11, 0.7, 15, 4.5],
        "line-opacity": 0.92,
      },
    });
  }

  // Night & Sunset glowing arterial light blooms
  if (isGlowing) {
    layers.push(
      {
        id: "almaty-road-night-bloom-wide",
        type: "line",
        source: "openmaptiles",
        "source-layer": "transportation",
        filter: ["in", "class", "motorway", "trunk", "primary", "secondary"],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": p.roadGlowOuter,
          "line-width": ["interpolate", ["linear"], ["zoom"], 10, 5, 15, 22],
          "line-blur": 10,
        },
      },
      {
        id: "almaty-road-night-bloom-core",
        type: "line",
        source: "openmaptiles",
        "source-layer": "transportation",
        filter: ["in", "class", "motorway", "trunk", "primary"],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": p.roadGlowInner,
          "line-width": ["interpolate", ["linear"], ["zoom"], 10, 1.5, 15, 6.5],
          "line-blur": 2,
        },
      }
    );
  }

  // Major roads (only in stylized 3D World mode — in Photo-3D Day we keep the real asphalt clean!)
  if (!photoMode) {
    layers.push(
      {
        id: "almaty-major-roads-casing",
        type: "line",
        source: "openmaptiles",
        "source-layer": "transportation",
        filter: ["in", "class", "motorway", "trunk", "primary", "secondary"],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": p.roadCasing,
          "line-width": ["interpolate", ["linear"], ["zoom"], 10, 2.5, 15, 12],
          "line-opacity": 0.92,
        },
      },
      {
        id: "almaty-secondary-roads",
        type: "line",
        source: "openmaptiles",
        "source-layer": "transportation",
        filter: ["==", "class", "secondary"],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": p.secondaryRoad,
          "line-width": ["interpolate", ["linear"], ["zoom"], 10, 1.4, 15, 7],
          "line-opacity": 0.96,
        },
      },
      {
        id: "almaty-primary-roads",
        type: "line",
        source: "openmaptiles",
        "source-layer": "transportation",
        filter: ["in", "class", "motorway", "trunk", "primary"],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": [
            "match",
            ["get", "class"],
            "motorway",
            p.motorway,
            "trunk",
            p.motorway,
            p.primaryRoad,
          ],
          "line-width": ["interpolate", ["linear"], ["zoom"], 10, 2.2, 15, 9.5],
          "line-opacity": 1,
        },
      }
    );
  }

  // Realistic cast drop-shadows beneath every 3D building
  layers.push({
    id: "almaty-building-shadows",
    type: "fill",
    source: "openmaptiles",
    "source-layer": "building",
    minzoom: 12.2,
    paint: {
      "fill-color": isNight ? "rgba(2, 6, 23, 0.55)" : "rgba(15, 23, 42, 0.32)",
      "fill-translate": time === "sunset" ? [10, 6] : [6, 8],
      "fill-translate-anchor": "map",
    },
  });

  // Solid 3D Extruded Buildings (window facade texture applied dynamically via registerAlmatyTextures)
  layers.push({
    id: "almaty-3d-buildings",
    type: "fill-extrusion",
    source: "openmaptiles",
    "source-layer": "building",
    minzoom: 12.2,
    paint: {
      "fill-extrusion-color": [
        "interpolate",
        ["linear"],
        ["coalesce", ["get", "render_height"], 12],
        0,
        p.buildingLow,
        24,
        p.buildingMid,
        65,
        p.buildingHigh,
      ],
      "fill-extrusion-height": [
        "interpolate",
        ["linear"],
        ["zoom"],
        12.2,
        0,
        13.2,
        ["*", ["coalesce", ["get", "render_height"], 12], 1.15],
      ],
      "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
      "fill-extrusion-opacity": 0.99,
      "fill-extrusion-vertical-gradient": true,
    },
  });

  // Night illuminated penthouse/skyscraper rooftop accents
  if (isNight) {
    layers.push({
      id: "almaty-night-roof-lights",
      type: "fill-extrusion",
      source: "openmaptiles",
      "source-layer": "building",
      minzoom: 13,
      filter: [">=", ["coalesce", ["get", "render_height"], 0], 26],
      paint: {
        "fill-extrusion-color": "#fbbf24",
        "fill-extrusion-base": [
          "*",
          ["coalesce", ["get", "render_height"], 26],
          1.15,
        ],
        "fill-extrusion-height": [
          "+",
          ["*", ["coalesce", ["get", "render_height"], 26], 1.15],
          2.2,
        ],
        "fill-extrusion-opacity": 0.9,
      },
    });
  }

  // Clean street & place labels
  layers.push(
    {
      id: "almaty-road-labels",
      type: "symbol",
      source: "openmaptiles",
      "source-layer": "transportation_name",
      minzoom: 13,
      layout: {
        "symbol-placement": "line",
        "text-field": ["coalesce", ["get", "name:ru"], ["get", "name"]],
        "text-font": ["Noto Sans Regular"],
        "text-size": ["interpolate", ["linear"], ["zoom"], 13, 10, 16, 13],
      },
      paint: {
        "text-color": p.labelColor,
        "text-halo-color": p.labelHalo,
        "text-halo-width": 1.6,
      },
    },
    {
      id: "almaty-place-labels",
      type: "symbol",
      source: "openmaptiles",
      "source-layer": "place",
      filter: ["in", "class", "city", "suburb", "neighbourhood", "quarter"],
      layout: {
        "text-field": ["coalesce", ["get", "name:ru"], ["get", "name"]],
        "text-font": ["Noto Sans Bold"],
        "text-size": [
          "match",
          ["get", "class"],
          "city",
          18,
          "suburb",
          13,
          11,
        ],
        "text-transform": "uppercase",
        "text-letter-spacing": 0.08,
      },
      paint: {
        "text-color": p.labelColor,
        "text-halo-color": p.labelHalo,
        "text-halo-width": 2,
      },
    }
  );

  return {
    version: 8,
    name: `CoolPlacesGIS Almaty Custom 3D (${time})`,
    glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
    light: {
      anchor: "viewport",
      color: p.lightColor,
      intensity: p.lightIntensity,
      position: p.lightPosition,
    },
    sky: {
      "sky-color": p.skyColor,
      "horizon-color": p.horizonColor,
      "fog-color": p.fogColor,
      "sky-horizon-blend": 0.55,
      "horizon-fog-blend": 0.65,
      "fog-ground-blend": isNight ? 0.5 : 0.35,
      "atmosphere-blend": 0.85,
    },
    sources: {
      openmaptiles: {
        type: "vector",
        url: "https://tiles.openfreemap.org/planet",
      },
      "almaty-dem": {
        type: "raster-dem",
        tiles: [
          "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png",
        ],
        encoding: "terrarium",
        tileSize: 256,
        maxzoom: 14,
      },
      "almaty-dem-hillshade": {
        type: "raster-dem",
        tiles: [
          "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png",
        ],
        encoding: "terrarium",
        tileSize: 256,
        maxzoom: 14,
      },
      "almaty-satellite": {
        type: "raster",
        tiles: [
          "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        ],
        tileSize: 256,
        maxzoom: 18,
      },
    },
    terrain: {
      source: "almaty-dem",
      exaggeration: 1.35,
    },
    layers,
  };
}
