import type maplibregl from "maplibre-gl";
import type { TimeOfDay } from "./almaty-style";

type LngLat = [number, number];

// Real major Almaty avenues for animated traffic simulation
const ALMATY_ROAD_CORRIDORS: LngLat[][] = [
  // Аль-Фараби (восток <-> запад)
  [
    [76.875, 43.2045],
    [76.905, 43.2085],
    [76.935, 43.2185],
    [76.960, 43.2242],
    [76.985, 43.2355],
  ],
  // Проспект Достык (от Райымбека вверх к Медеу)
  [
    [76.9575, 43.268],
    [76.9574, 43.2442],
    [76.9602, 43.2248],
    [76.9760, 43.2040],
    [77.0120, 43.1820],
  ],
  // Проспект Абая (запад <-> восток)
  [
    [76.872, 43.2398],
    [76.908, 43.2403],
    [76.942, 43.2412],
    [76.960, 43.2424],
    [76.982, 43.2435],
  ],
  // Проспект Назарбаева (север <-> юг)
  [
    [76.9478, 43.271],
    [76.9482, 43.255],
    [76.9488, 43.238],
    [76.9496, 43.222],
  ],
  // Улица Толе би (запад <-> восток)
  [
    [76.885, 43.2535],
    [76.918, 43.2542],
    [76.946, 43.2548],
    [76.975, 43.2555],
  ],
  // Проспект Сейфуллина (север <-> юг)
  [
    [76.9345, 43.275],
    [76.9348, 43.255],
    [76.9352, 43.235],
    [76.9358, 43.216],
  ],
  // Улица Сатпаева (запад <-> восток)
  [
    [76.890, 43.2345],
    [76.922, 43.2355],
    [76.958, 43.2375],
  ],
];

// Real pedestrian zones of Almaty (Panfilov, Arbat, Terrenkur, 28 Panfilov Park)
const ALMATY_WALKWAYS: LngLat[][] = [
  // Пешеходная ул. Панфилова
  [
    [76.9438, 43.2618],
    [76.9441, 43.2528],
    [76.9445, 43.2478],
  ],
  // Алматинский Арбат (пр. Жибек Жолы)
  [
    [76.9380, 43.2616],
    [76.9440, 43.2618],
    [76.9510, 43.2622],
  ],
  // Терренкур вдоль Малой Алматинки
  [
    [76.9615, 43.2385],
    [76.9648, 43.2270],
    [76.9685, 43.2165],
  ],
  // Парк им. 28 гвардейцев-панфиловцев
  [
    [76.9502, 43.2588],
    [76.9533, 43.2588],
    [76.9565, 43.2590],
  ],
  // Главный Ботанический сад
  [
    [76.9110, 43.2225],
    [76.9136, 43.2194],
    [76.9165, 43.2165],
  ],
];

interface PathAgent {
  path: LngLat[];
  t: number; // 0..1 progress
  speed: number; // progress per second
  direction: 1 | -1;
  laneOffset: number;
  color: string;
}

const CAR_COLORS = [
  "#f8fafc",
  "#ef4444",
  "#38bdf8",
  "#f59e0b",
  "#cbd5e1",
  "#a78bfa",
  "#34d399",
];

const PEDESTRIAN_COLORS = ["#f472b6", "#38bdf8", "#facc15", "#4ade80", "#fb923c"];

function samplePolyline(
  path: LngLat[],
  t: number,
  laneOffset: number
): { lng: number; lat: number; dx: number; dy: number } {
  const segCount = path.length - 1;
  const clamped = Math.max(0, Math.min(0.9999, t));
  const scaled = clamped * segCount;
  const idx = Math.min(segCount - 1, Math.floor(scaled));
  const localT = scaled - idx;

  const [x1, y1] = path[idx];
  const [x2, y2] = path[idx + 1];

  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  // Perpendicular lane offset
  const nx = -dy / len;
  const ny = dx / len;

  return {
    lng: x1 + dx * localT + nx * laneOffset,
    lat: y1 + dy * localT + ny * laneOffset,
    dx: dx / len,
    dy: dy / len,
  };
}

function createCirclePolygon(
  centerLng: number,
  centerLat: number,
  radiusMeters: number,
  sides = 16
): LngLat[] {
  const coords: LngLat[] = [];
  const latDeg = radiusMeters / 111320;
  const lngDeg = radiusMeters / (111320 * Math.cos((centerLat * Math.PI) / 180));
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
  // Iconic Almaty 3D extruded landmarks: Kok-Tobe TV Tower & Hotel Kazakhstan Golden Crown
  const kokTobeLng = 76.9760;
  const kokTobeLat = 43.2256;
  const hotelKazLng = 76.9574;
  const hotelKazLat = 43.2442;

  return {
    type: "FeatureCollection",
    features: [
      // Kok-Tobe TV Tower base shaft
      {
        type: "Feature",
        properties: { height: 250, base: 0, kind: "tower-body" },
        geometry: {
          type: "Polygon",
          coordinates: [createCirclePolygon(kokTobeLng, kokTobeLat, 10, 12)],
        },
      },
      // Kok-Tobe observation pod
      {
        type: "Feature",
        properties: { height: 278, base: 245, kind: "tower-glow" },
        geometry: {
          type: "Polygon",
          coordinates: [createCirclePolygon(kokTobeLng, kokTobeLat, 20, 16)],
        },
      },
      // Kok-Tobe spire
      {
        type: "Feature",
        properties: { height: 371, base: 278, kind: "tower-spire" },
        geometry: {
          type: "Polygon",
          coordinates: [createCirclePolygon(kokTobeLng, kokTobeLat, 4.5, 10)],
        },
      },
      // Hotel Kazakhstan iconic golden crown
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

export class AlmatyLivingWorld {
  private map: maplibregl.Map;
  private cars: PathAgent[] = [];
  private pedestrians: PathAgent[] = [];
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private enabled = true;

  constructor(map: maplibregl.Map) {
    this.map = map;
    this.initAgents();
  }

  private initAgents() {
    this.cars = [];
    ALMATY_ROAD_CORRIDORS.forEach((path, roadIdx) => {
      const carsPerRoad = 8;
      for (let i = 0; i < carsPerRoad; i++) {
        const direction: 1 | -1 = i % 2 === 0 ? 1 : -1;
        this.cars.push({
          path,
          t: (i / carsPerRoad + roadIdx * 0.13) % 1,
          speed: 0.014 + ((i * 7 + roadIdx * 3) % 9) * 0.0022,
          direction,
          laneOffset: direction === 1 ? 0.00014 : -0.00014,
          color: CAR_COLORS[(i + roadIdx) % CAR_COLORS.length],
        });
      }
    });

    this.pedestrians = [];
    ALMATY_WALKWAYS.forEach((path, wIdx) => {
      const walkersPerPath = 9;
      for (let i = 0; i < walkersPerPath; i++) {
        const direction: 1 | -1 = i % 2 === 0 ? 1 : -1;
        this.pedestrians.push({
          path,
          t: (i / walkersPerPath + wIdx * 0.19) % 1,
          speed: 0.0045 + ((i * 5 + wIdx * 2) % 6) * 0.0009,
          direction,
          laneOffset: ((i % 3) - 1) * 0.00008,
          color: PEDESTRIAN_COLORS[(i + wIdx) % PEDESTRIAN_COLORS.length],
        });
      }
    });
  }

  public mountLayers(time: TimeOfDay) {
    const map = this.map;
    const isNight = time === "night";
    const isGlowing = time === "night" || time === "sunset";

    // 1. Custom 3D Landmarks (Kok-Tobe TV Tower & Hotel Kazakhstan Crown)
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
          "fill-extrusion-opacity": 0.96,
        },
      });
    }

    // 2. Cars GeoJSON sources (body + headlights + taillights)
    const emptyFC: GeoJSON.FeatureCollection = {
      type: "FeatureCollection",
      features: [],
    };
    if (!map.getSource("almaty-cars")) {
      map.addSource("almaty-cars", { type: "geojson", data: emptyFC });
    }
    if (!map.getSource("almaty-car-lights")) {
      map.addSource("almaty-car-lights", { type: "geojson", data: emptyFC });
    }
    if (!map.getSource("almaty-pedestrians")) {
      map.addSource("almaty-pedestrians", { type: "geojson", data: emptyFC });
    }

    // Headlight & taillight glows (bright at night & sunset!)
    if (!map.getLayer("almaty-car-lights-layer")) {
      map.addLayer({
        id: "almaty-car-lights-layer",
        type: "circle",
        source: "almaty-car-lights",
        minzoom: 11.2,
        paint: {
          "circle-radius": [
            "interpolate",
            ["linear"],
            ["zoom"],
            11.2,
            isNight ? 3.5 : 1.5,
            15.5,
            isNight ? 10 : 4.5,
          ],
          "circle-color": [
            "match",
            ["get", "beam"],
            "head",
            "#fef9c3",
            "#ef4444",
          ],
          "circle-blur": isNight ? 0.85 : 0.6,
          "circle-opacity": isNight ? 0.88 : time === "sunset" ? 0.55 : 0.15,
        },
      });
    }

    // Car bodies
    if (!map.getLayer("almaty-cars-layer")) {
      map.addLayer({
        id: "almaty-cars-layer",
        type: "circle",
        source: "almaty-cars",
        minzoom: 11.5,
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 11.5, 2.2, 15.5, 5.2],
          "circle-color": ["get", "color"],
          "circle-stroke-width": 1.2,
          "circle-stroke-color": isNight ? "#0f172a" : "#1e293b",
          "circle-opacity": 0.96,
        },
      });
    }

    // Pedestrians
    if (!map.getLayer("almaty-pedestrians-layer")) {
      map.addLayer({
        id: "almaty-pedestrians-layer",
        type: "circle",
        source: "almaty-pedestrians",
        minzoom: 12.8,
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 12.8, 2.0, 16, 4.0],
          "circle-color": isNight ? "#fde68a" : ["get", "color"],
          "circle-stroke-width": 1,
          "circle-stroke-color": isNight ? "#f59e0b" : "#ffffff",
          "circle-opacity": 0.92,
        },
      });
    }

    this.pushFrame();
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
    const vis = enabled ? "visible" : "none";
    for (const id of [
      "almaty-cars-layer",
      "almaty-car-lights-layer",
      "almaty-pedestrians-layer",
    ]) {
      if (this.map.getLayer(id)) {
        this.map.setLayoutProperty(id, "visibility", vis);
      }
    }
    if (enabled && this.rafId === null) {
      this.start();
    } else if (!enabled && this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public start() {
    if (this.rafId !== null || !this.enabled) return;
    this.lastTimestamp = performance.now();

    const tick = (now: number) => {
      if (!this.enabled) {
        this.rafId = null;
        return;
      }
      const dt = Math.min(0.1, (now - this.lastTimestamp) / 1000);
      // Update ~30fps for smooth motion with low CPU/battery impact
      if (dt >= 0.032) {
        this.lastTimestamp = now;
        this.step(dt);
        this.pushFrame();
      }
      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
  }

  public stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private step(dt: number) {
    for (const car of this.cars) {
      car.t += car.speed * car.direction * dt;
      if (car.t >= 1) car.t = 0.001;
      if (car.t <= 0) car.t = 0.999;
    }
    for (const ped of this.pedestrians) {
      ped.t += ped.speed * ped.direction * dt;
      if (ped.t >= 1) {
        ped.t = 0.999;
        ped.direction = -1;
      } else if (ped.t <= 0) {
        ped.t = 0.001;
        ped.direction = 1;
      }
    }
  }

  private pushFrame() {
    const carsSource = this.map.getSource("almaty-cars") as
      | maplibregl.GeoJSONSource
      | undefined;
    const lightsSource = this.map.getSource("almaty-car-lights") as
      | maplibregl.GeoJSONSource
      | undefined;
    const pedSource = this.map.getSource("almaty-pedestrians") as
      | maplibregl.GeoJSONSource
      | undefined;

    if (!carsSource || !lightsSource || !pedSource) return;

    const carFeatures: GeoJSON.Feature[] = [];
    const lightFeatures: GeoJSON.Feature[] = [];

    for (const car of this.cars) {
      const pos = samplePolyline(car.path, car.t, car.laneOffset);
      carFeatures.push({
        type: "Feature",
        properties: { color: car.color },
        geometry: { type: "Point", coordinates: [pos.lng, pos.lat] },
      });

      const beamOffset = 0.00024 * car.direction;
      lightFeatures.push(
        {
          type: "Feature",
          properties: { beam: "head" },
          geometry: {
            type: "Point",
            coordinates: [pos.lng + pos.dx * beamOffset, pos.lat + pos.dy * beamOffset],
          },
        },
        {
          type: "Feature",
          properties: { beam: "tail" },
          geometry: {
            type: "Point",
            coordinates: [pos.lng - pos.dx * beamOffset, pos.lat - pos.dy * beamOffset],
          },
        }
      );
    }

    const pedFeatures: GeoJSON.Feature[] = this.pedestrians.map((ped) => {
      const pos = samplePolyline(ped.path, ped.t, ped.laneOffset);
      return {
        type: "Feature",
        properties: { color: ped.color },
        geometry: { type: "Point", coordinates: [pos.lng, pos.lat] },
      };
    });

    carsSource.setData({ type: "FeatureCollection", features: carFeatures });
    lightsSource.setData({ type: "FeatureCollection", features: lightFeatures });
    pedSource.setData({ type: "FeatureCollection", features: pedFeatures });
  }
}
