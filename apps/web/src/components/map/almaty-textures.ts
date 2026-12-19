import type maplibregl from "maplibre-gl";
import type { TimeOfDay } from "./almaty-style";

function addCanvasImage(
  map: maplibregl.Map,
  name: string,
  canvas: HTMLCanvasElement,
  pixelRatio = 2
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  if (map.hasImage(name)) {
    map.removeImage(name);
  }
  map.addImage(
    name,
    {
      width: canvas.width,
      height: canvas.height,
      data: new Uint8Array(imageData.data.buffer),
    },
    { pixelRatio }
  );
}

/**
 * Generates a realistic seamless architectural facade pattern with windows & floor ledges.
 */
function createFacadeCanvas(time: TimeOfDay): HTMLCanvasElement {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  // Base wall color
  if (time === "day") {
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, "#d8dee6");
    grad.addColorStop(1, "#c2cbd6");
    ctx.fillStyle = grad;
  } else if (time === "sunset") {
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, "#8f6a66");
    grad.addColorStop(1, "#5c4654");
    ctx.fillStyle = grad;
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, "#192338");
    grad.addColorStop(1, "#0f172a");
    ctx.fillStyle = grad;
  }
  ctx.fillRect(0, 0, size, size);

  // Subtle architectural panel grid
  const cols = 8;
  const rows = 8;
  const cellW = size / cols;
  const cellH = size / rows;

  for (let r = 0; r < rows; r++) {
    // Horizontal floor slab ledge
    ctx.fillStyle =
      time === "day"
        ? "rgba(255,255,255,0.45)"
        : time === "sunset"
          ? "rgba(253,186,116,0.22)"
          : "rgba(148,163,184,0.12)";
    ctx.fillRect(0, r * cellH, size, 2);

    for (let c = 0; c < cols; c++) {
      const hash = ((r * 31 + c * 17) ^ (r * c * 13)) & 255;
      const wx = c * cellW + 3;
      const wy = r * cellH + 4;
      const ww = cellW - 6;
      const wh = cellH - 6;

      if (time === "day") {
        // Glass window with subtle sky reflection
        const winGrad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
        winGrad.addColorStop(0, hash % 3 === 0 ? "#64748b" : "#475569");
        winGrad.addColorStop(1, hash % 4 === 0 ? "#94a3b8" : "#334155");
        ctx.fillStyle = winGrad;
        ctx.fillRect(wx, wy, ww, wh);

        // Specular reflection streak
        ctx.fillStyle = "rgba(224, 242, 254, 0.35)";
        ctx.fillRect(wx, wy, ww, 2);
      } else if (time === "sunset") {
        const isLit = hash % 5 === 0;
        ctx.fillStyle = isLit
          ? "#fde68a"
          : hash % 2 === 0
            ? "#4c394f"
            : "#3a2d42";
        ctx.fillRect(wx, wy, ww, wh);
        if (!isLit) {
          ctx.fillStyle = "rgba(251, 146, 60, 0.25)";
          ctx.fillRect(wx, wy, ww, 2);
        }
      } else {
        // Night: mix of warm lit windows, cool office windows, and dark rooms
        if (hash % 7 === 0 || hash % 11 === 0) {
          ctx.fillStyle = "#fde68a"; // warm apartment light
        } else if (hash % 13 === 0) {
          ctx.fillStyle = "#93c5fd"; // cool office light
        } else if (hash % 17 === 0) {
          ctx.fillStyle = "#fdba74"; // amber lamp
        } else {
          ctx.fillStyle = "#0b1120"; // unlit glass
        }
        ctx.fillRect(wx, wy, ww, wh);
      }
    }
  }

  return canvas;
}

/**
 * Generates a realistic top-down car sprite facing NORTH (0 deg) with shadow, windshield, and lights.
 */
function createCarSpriteCanvas(
  bodyColor: string,
  isNight: boolean
): HTMLCanvasElement {
  const w = 36;
  const h = 68;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  // Ground drop shadow
  ctx.fillStyle = "rgba(2, 6, 23, 0.42)";
  ctx.beginPath();
  ctx.roundRect(7, 9, 24, 52, 8);
  ctx.fill();

  // Main car body
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.roundRect(6, 7, 24, 50, 7);
  ctx.fill();

  // Subtle body outline
  ctx.strokeStyle = "rgba(15, 23, 42, 0.55)";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Windshield (front = top, facing North)
  ctx.fillStyle = isNight ? "#0f172a" : "#1e293b";
  ctx.beginPath();
  ctx.roundRect(9, 17, 18, 10, 3);
  ctx.fill();

  // Roof highlight
  ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
  ctx.beginPath();
  ctx.roundRect(10, 28, 16, 14, 3);
  ctx.fill();

  // Rear window
  ctx.fillStyle = isNight ? "#0f172a" : "#334155";
  ctx.beginPath();
  ctx.roundRect(10, 43, 16, 6, 2);
  ctx.fill();

  // Headlights (front)
  ctx.fillStyle = isNight ? "#fef08a" : "#ffffff";
  ctx.fillRect(8, 7, 5, 3);
  ctx.fillRect(23, 7, 5, 3);

  // Taillights (rear)
  ctx.fillStyle = "#ef4444";
  ctx.fillRect(8, 54, 5, 3);
  ctx.fillRect(23, 54, 5, 3);

  return canvas;
}

/**
 * Generates a directional glowing headlight beam cone facing NORTH for night driving.
 */
function createHeadlightConeCanvas(): HTMLCanvasElement {
  const w = 64;
  const h = 96;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(w / 2, h - 10, w / 2, 4);
  grad.addColorStop(0, "rgba(254, 249, 195, 0.72)");
  grad.addColorStop(0.45, "rgba(254, 240, 138, 0.28)");
  grad.addColorStop(1, "rgba(254, 240, 138, 0)");

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 7, h - 12);
  ctx.lineTo(w / 2 + 7, h - 12);
  ctx.lineTo(w - 4, 4);
  ctx.lineTo(4, 4);
  ctx.closePath();
  ctx.fill();

  return canvas;
}

/**
 * Generates a top-down stylized pedestrian figure (shadow + shoulders + head).
 */
function createPedestrianSpriteCanvas(
  jacketColor: string,
  isNight: boolean
): HTMLCanvasElement {
  const size = 28;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  // Soft drop shadow
  ctx.fillStyle = "rgba(2, 6, 23, 0.35)";
  ctx.beginPath();
  ctx.ellipse(15, 16, 7, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Shoulders
  ctx.fillStyle = jacketColor;
  ctx.beginPath();
  ctx.ellipse(14, 14, 7.5, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = isNight ? "rgba(254, 240, 138, 0.55)" : "rgba(15, 23, 42, 0.4)";
  ctx.lineWidth = 1;
  ctx.stroke();

  // Head
  ctx.fillStyle = "#fde6d2";
  ctx.beginPath();
  ctx.arc(14, 13, 3.6, 0, Math.PI * 2);
  ctx.fill();

  // Hair cap
  ctx.fillStyle = "#1e293b";
  ctx.beginPath();
  ctx.arc(14, 12.6, 3.2, Math.PI, Math.PI * 2);
  ctx.fill();

  return canvas;
}

export const CAR_SPRITE_KEYS = [
  { key: "car-white", color: "#f8fafc" },
  { key: "car-silver", color: "#cbd5e1" },
  { key: "car-red", color: "#dc2626" },
  { key: "car-blue", color: "#2563eb" },
  { key: "car-amber", color: "#d97706" },
  { key: "car-dark", color: "#334155" },
] as const;

export const PED_SPRITE_KEYS = [
  { key: "ped-rose", color: "#e11d48" },
  { key: "ped-sky", color: "#0284c7" },
  { key: "ped-amber", color: "#eab308" },
  { key: "ped-emerald", color: "#10b981" },
  { key: "ped-violet", color: "#7c3aed" },
] as const;

export function registerAlmatyTextures(map: maplibregl.Map, time: TimeOfDay) {
  const isNight = time === "night";

  // 1. Seamless building window facade texture
  addCanvasImage(map, "almaty-facade", createFacadeCanvas(time), 1);

  // 2. Top-down car sprites + night headlight beam
  for (const car of CAR_SPRITE_KEYS) {
    addCanvasImage(map, car.key, createCarSpriteCanvas(car.color, isNight), 2);
  }
  addCanvasImage(map, "car-headlight-cone", createHeadlightConeCanvas(), 2);

  // 3. Top-down pedestrian sprites
  for (const ped of PED_SPRITE_KEYS) {
    addCanvasImage(
      map,
      ped.key,
      createPedestrianSpriteCanvas(ped.color, isNight),
      2
    );
  }
}
