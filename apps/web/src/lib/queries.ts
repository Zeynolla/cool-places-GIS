import {
  prisma,
  parseTagsJson,
  type SerializedPlace,
  type SerializedRoute,
  type PlaceCategory,
  type PriceTier,
} from "@coolplaces/database";

export async function getPublishedPlaces(filters?: {
  category?: string | null;
  q?: string | null;
  district?: string | null;
  bbox?: [number, number, number, number] | null; // [minLng, minLat, maxLng, maxLat]
}): Promise<SerializedPlace[]> {
  const where: Record<string, unknown> = {
    isPublished: true,
  };

  if (filters?.category && filters.category !== "ALL") {
    where.category = filters.category;
  }

  if (filters?.district && filters.district !== "ALL") {
    where.district = filters.district;
  }

  if (filters?.bbox) {
    const [minLng, minLat, maxLng, maxLat] = filters.bbox;
    where.lng = { gte: minLng, lte: maxLng };
    where.lat = { gte: minLat, lte: maxLat };
  }

  if (filters?.q && filters.q.trim().length > 0) {
    const q = filters.q.trim();
    where.OR = [
      { title: { contains: q } },
      { shortDescription: { contains: q } },
      { address: { contains: q } },
      { tagsJson: { contains: q } },
    ];
  }

  const rows = await prisma.place.findMany({
    where,
    include: {
      eventDetail: true,
      offers: {
        where: { isActive: true },
        orderBy: { priceKzt: "asc" },
      },
    },
    orderBy: [{ isPromoted: "desc" }, { rating: "desc" }, { updatedAt: "desc" }],
  });

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category as PlaceCategory,
    district: row.district,
    shortDescription: row.shortDescription,
    fullDescription: row.fullDescription,
    lat: row.lat,
    lng: row.lng,
    address: row.address,
    coverImage: row.coverImage,
    rating: row.rating,
    priceTier: row.priceTier as PriceTier,
    openingHours: row.openingHours,
    tags: parseTagsJson(row.tagsJson),
    isPublished: row.isPublished,
    isPromoted: row.isPromoted,
    promoLabel: row.promoLabel,
    isPremiumOnly: row.isPremiumOnly,
    eventDetail: row.eventDetail
      ? {
          id: row.eventDetail.id,
          startsAt: row.eventDetail.startsAt.toISOString(),
          endsAt: row.eventDetail.endsAt
            ? row.eventDetail.endsAt.toISOString()
            : null,
          organizer: row.eventDetail.organizer,
          minTicketPriceKzt: row.eventDetail.minTicketPriceKzt,
        }
      : null,
    offers: row.offers.map((o) => ({
      id: o.id,
      type: o.type,
      title: o.title,
      description: o.description,
      priceKzt: o.priceKzt,
      badgeText: o.badgeText,
    })),
  }));
}

export async function getCuratedRoutes(): Promise<SerializedRoute[]> {
  const routes = await prisma.route.findMany({
    include: {
      stops: {
        orderBy: { orderIndex: "asc" },
        include: {
          place: true,
        },
      },
    },
    orderBy: [{ isPremium: "asc" }, { createdAt: "asc" }],
  });

  return routes.map((route) => ({
    id: route.id,
    slug: route.slug,
    title: route.title,
    description: route.description,
    durationMinutes: route.durationMinutes,
    distanceKm: route.distanceKm,
    isPremium: route.isPremium,
    stops: route.stops
      .filter((s) => s.place.isPublished)
      .map((s) => ({
        id: s.id,
        orderIndex: s.orderIndex,
        curatorNote: s.curatorNote,
        place: {
          id: s.place.id,
          slug: s.place.slug,
          title: s.place.title,
          category: s.place.category,
          lat: s.place.lat,
          lng: s.place.lng,
          coverImage: s.place.coverImage,
          isPremiumOnly: s.place.isPremiumOnly,
        },
      })),
  }));
}

export async function getUserSavedPlaceIds(userId?: string | null): Promise<string[]> {
  if (!userId) return [];
  const saved = await prisma.savedPlace.findMany({
    where: { userId },
    select: { placeId: true },
  });
  return saved.map((s) => s.placeId);
}
