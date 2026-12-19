import type maplibregl from "maplibre-gl";
import type { TimeOfDay } from "./almaty-style";
import { registerAlmatyTextures } from "./almaty-textures";

type LngLat = [number, number];

function createCirclePolygon(
  centerLng: number,
  centerLat: number,
  radiusMeters: number,
  sides = 16
): LngLat[] {
  const coords: LngLat[] = [];
  const latDeg = radiusMeters / 111320;
  const lngDeg =
    radiusMeters / (111320 * Math.cos((centerLat * Math.PI) / 180));
  for (let i = 0; i <= sides; i++) {
    const angle = (i / sides) * Math.PI * 2;
    coords.push([
      centerLng + Math.cos(angle) * lngDeg,
      centerLat + Math.sin(angle) * latDeg,
    ]);
  }
  return coords;
}

function buildCustom3DLandmarksGeoJSON(): GeoJSON.FeatureCollection {
  const kokTobeLng = 76.976;
  const kokTobeLat = 43.2256;
  const hotelKazLng = 76.9574;
  const hotelKazLat = 43.2442;

  return {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: { height: 250, base: 0, kind: "tower-body" },
        geometry: {
          type: "Polygon",
          coordinates: [createCirclePolygon(kokTobeLng, kokTobeLat, 10, 12)],
        },
      },
      {
        type: "Feature",
        properties: { height: 278, base: 245, kind: "tower-glow" },
        geometry: {
          type: "Polygon",
          coordinates: [createCirclePolygon(kokTobeLng, kokTobeLat, 20, 16)],
        },
      },
      {
        type: "Feature",
        properties: { height: 371, base: 278, kind: "tower-spire" },
        geometry: {
          type: "Polygon",
          coordinates: [createCirclePolygon(kokTobeLng, kokTobeLat, 4.5, 10)],
        },
      },
      {
        type: "Feature",
        properties: { height: 118, base: 102, kind: "kazakhstan-crown" },
        geometry: {
          type: "Polygon",
          coordinates: [createCirclePolygon(hotelKazLng, hotelKazLat, 18, 8)],
        },
      },
    ],
  };
}

export function mountAlmaty3DDetails(map: maplibregl.Map, time: TimeOfDay) {
  const isNight = time === "night";
  const isGlowing = time === "night" || time === "sunset";

  registerAlmatyTextures(map, time);

  if (map.getLayer("almaty-3d-buildings")) {
    map.setPaintProperty(
      "almaty-3d-buildings",
      "fill-extrusion-pattern",
      "almaty-facade"
    );
  }

  if (!map.getSource("almaty-3d-landmarks")) {
    map.addSource("almaty-3d-landmarks", {
      type: "geojson",
      data: buildCustom3DLandmarksGeoJSON(),
    });
  }

  if (!map.getLayer("almaty-3d-landmarks-layer")) {
    map.addLayer({
      id: "almaty-3d-landmarks-layer",
      type: "fill-extrusion",
      source: "almaty-3d-landmarks",
      paint: {
        "fill-extrusion-color": [
          "match",
          ["get", "kind"],
          "tower-body",
          isNight ? "#334155" : "#e2e8f0",
          "tower-glow",
          isGlowing ? "#38bdf8" : "#cbd5e1",
          "tower-spire",
          isGlowing ? "#f43f5e" : "#ef4444",
          "kazakhstan-crown",
          "#f59e0b",
          "#ffffff",
        ],
        "fill-extrusion-height": ["get", "height"],
        "fill-extrusion-base": ["get", "base"],
        "fill-extrusion-opacity": 0.98,
      },
    });
  }
}
