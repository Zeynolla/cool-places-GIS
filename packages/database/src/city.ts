export type PlaceCategory = "EVENT" | "VENUE" | "SCENIC" | "LANDMARK";

export type PriceTier = "FREE" | "BUDGET" | "MID" | "HIGH";

export type OfferType = "TICKET" | "TOUR" | "AUDIOGUIDE" | "VOUCHER";

export interface CategoryMeta {
  id: PlaceCategory;
  label: string;
  singularLabel: string;
  color: string;
  bgLight: string;
  textDark: string;
  description: string;
}

export const ALMATY_CONFIG = {
  id: "almaty",
  name: "Алматы",
  country: "Казахстан",
  tagline: "События, гастрономия, горные панорамы и архитектура любимого города",
  currency: "KZT",
  currencySymbol: "₸",
  timezone: "Asia/Almaty",
  center: {
    lat: 43.2465,
    lng: 76.9455,
  },
  defaultZoom: 12.6,
  defaultPitch: 35,
  bounds: {
    minLng: 76.72,
    minLat: 43.05,
    maxLng: 77.15,
    maxLat: 43.40,
  },
  mapStyleUrl: "https://tiles.openfreemap.org/styles/liberty",
  districts: [
    "Медеуский район",
    "Алмалинский район",
    "Бостандыкский район",
    "Ауэзовский район",
    "Жетысуский район",
    "Турксибский район",
    "Наурызбайский район",
    "Алатауский район",
  ],
} as const;

export const PLACE_CATEGORIES: Record<PlaceCategory, CategoryMeta> = {
  EVENT: {
    id: "EVENT",
    label: "Ивенты",
    singularLabel: "Ивент",
    color: "#E11D48",
    bgLight: "#FFE4E6",
    textDark: "#9F1239",
    description: "Концерты, фестивали, выставки, лекции и городские события",
  },
  VENUE: {
    id: "VENUE",
    label: "Заведения",
    singularLabel: "Заведение",
    color: "#D97706",
    bgLight: "#FEF3C7",
    textDark: "#92400E",
    description: "Кофейни, рестораны, бары и культурно-гастрономические точки",
  },
  SCENIC: {
    id: "SCENIC",
    label: "Красивые места",
    singularLabel: "Красивая локация",
    color: "#059669",
    bgLight: "#D1FAE5",
    textDark: "#065F46",
    description: "Смотровые площадки, парки, набережные и виды на Заилийский Алатау",
  },
  LANDMARK: {
    id: "LANDMARK",
    label: "История и архитектура",
    singularLabel: "Достопримечательность",
    color: "#4F46E5",
    bgLight: "#E0E7FF",
    textDark: "#3730A3",
    description: "Знаковые памятники, советский модернизм и история Золотого квадрата",
  },
};

export const PRICE_TIERS: Record<PriceTier, { label: string; short: string }> = {
  FREE: { label: "Бесплатно", short: "0 ₸" },
  BUDGET: { label: "Доступно (до 4 000 ₸)", short: "₸" },
  MID: { label: "Средний чек (4 000 – 12 000 ₸)", short: "₸₸" },
  HIGH: { label: "Премиум (от 12 000 ₸)", short: "₸₸₸" },
};

export const OFFER_TYPES: Record<OfferType, { label: string }> = {
  TICKET: { label: "Билет" },
  TOUR: { label: "Экскурсия" },
  AUDIOGUIDE: { label: "Аудиогид" },
  VOUCHER: { label: "Депозит / Сертификат" },
};

export function formatKzt(amount: number): string {
  if (amount <= 0) return "Бесплатно";
  return `${new Intl.NumberFormat("ru-RU").format(amount)} ₸`;
}

export function slugifyTitle(text: string): string {
  const cyrToLat: Record<string, string> = {
    а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "zh",
    з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o",
    п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts",
    ч: "ch", ш: "sh", щ: "shch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
    ә: "a", і: "i", ң: "ng", ғ: "gh", ү: "u", ұ: "u", қ: "q", ө: "o", һ: "h",
  };
  return text
    .toLowerCase()
    .split("")
    .map((ch) => (ch in cyrToLat ? cyrToLat[ch] : ch))
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
