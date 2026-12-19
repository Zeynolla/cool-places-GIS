import { PrismaClient, Prisma } from "@prisma/client";
import { loadRootEnv } from "./env";

loadRootEnv();

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export * from "@prisma/client";
export { Prisma };
export * from "./city";
export { loadRootEnv } from "./env";

export interface SerializedOffer {
  id: string;
  type: string;
  title: string;
  description: string | null;
  priceKzt: number;
  badgeText: string | null;
}

export interface SerializedEventDetail {
  id: string;
  startsAt: string;
  endsAt: string | null;
  organizer: string | null;
  minTicketPriceKzt: number;
}

export interface SerializedPlace {
  id: string;
  slug: string;
  title: string;
  category: "EVENT" | "VENUE" | "SCENIC" | "LANDMARK";
  district: string;
  shortDescription: string;
  fullDescription: string;
  lat: number;
  lng: number;
  address: string;
  coverImage: string;
  rating: number;
  priceTier: "FREE" | "BUDGET" | "MID" | "HIGH";
  openingHours: string | null;
  tags: string[];
  isPublished: boolean;
  isPromoted: boolean;
  promoLabel: string | null;
  isPremiumOnly: boolean;
  eventDetail: SerializedEventDetail | null;
  offers: SerializedOffer[];
}

export interface SerializedRouteStop {
  id: string;
  orderIndex: number;
  curatorNote: string | null;
  place: {
    id: string;
    slug: string;
    title: string;
    category: string;
    lat: number;
    lng: number;
    coverImage: string;
    isPremiumOnly: boolean;
  };
}

export interface SerializedRoute {
  id: string;
  slug: string;
  title: string;
  description: string;
  durationMinutes: number;
  distanceKm: number;
  isPremium: boolean;
  stops: SerializedRouteStop[];
}

export function parseTagsJson(tagsJson: string | null | undefined): string[] {
  if (!tagsJson) return [];
  try {
    const parsed = JSON.parse(tagsJson);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}
