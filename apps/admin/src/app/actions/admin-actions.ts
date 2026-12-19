"use server";

import { revalidatePath } from "next/cache";
import { prisma, slugifyTitle } from "@coolplaces/database";
import { signIn, signOut } from "@/auth";
import { assertAdminApiSession } from "@/lib/require-admin";

export async function adminSignInWithGoogleAction() {
  await signIn("google", { redirectTo: "/" });
}

export async function adminSignOutAction() {
  await signOut({ redirectTo: "/login" });
}

export interface OfferInput {
  type: string;
  title: string;
  description: string;
  priceKzt: number;
  badgeText: string;
}

export interface UpsertPlacePayload {
  id?: string;
  title: string;
  slug?: string;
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
  openingHours: string;
  tags: string[];
  isPublished: boolean;
  isPromoted: boolean;
  promoLabel: string;
  isPremiumOnly: boolean;
  hasEventDetail: boolean;
  eventStartsAt?: string;
  eventEndsAt?: string;
  eventOrganizer?: string;
  eventMinTicketPriceKzt?: number;
  offers: OfferInput[];
}

export async function upsertPlaceAction(payload: UpsertPlacePayload) {
  await assertAdminApiSession();

  const title = payload.title.trim();
  if (!title) {
    throw new Error("Название обязательно");
  }

  let baseSlug = slugifyTitle(payload.slug?.trim() || title);
  if (!baseSlug) {
    baseSlug = `place-${Date.now()}`;
  }

  // Ensure slug uniqueness
  const conflicting = await prisma.place.findFirst({
    where: {
      slug: baseSlug,
      ...(payload.id ? { NOT: { id: payload.id } } : {}),
    },
    select: { id: true },
  });
  const finalSlug = conflicting
    ? `${baseSlug}-${Math.floor(1000 + Math.random() * 9000)}`
    : baseSlug;

  const lat = Number(payload.lat);
  const lng = Number(payload.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    throw new Error("Укажите корректные координаты на карте");
  }

  const commonData = {
    slug: finalSlug,
    title,
    category: payload.category,
    district: payload.district.trim() || "Медеуский район",
    shortDescription: payload.shortDescription.trim(),
    fullDescription:
      payload.fullDescription.trim() || payload.shortDescription.trim(),
    lat,
    lng,
    address: payload.address.trim(),
    coverImage:
      payload.coverImage.trim() ||
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
    rating: Math.min(5, Math.max(1, Number(payload.rating) || 4.8)),
    priceTier: payload.priceTier,
    openingHours: payload.openingHours.trim() || null,
    tagsJson: JSON.stringify(
      payload.tags.map((t) => t.trim()).filter(Boolean)
    ),
    isPublished: Boolean(payload.isPublished),
    isPromoted: Boolean(payload.isPromoted),
    promoLabel: payload.isPromoted
      ? payload.promoLabel.trim() || "Промо"
      : null,
    isPremiumOnly: Boolean(payload.isPremiumOnly),
  };

  const validOffers = (payload.offers || [])
    .filter((o) => o.title.trim().length > 0)
    .map((o) => ({
      type: o.type || "TICKET",
      title: o.title.trim(),
      description: o.description.trim() || null,
      priceKzt: Math.max(0, Math.round(Number(o.priceKzt) || 0)),
      badgeText: o.badgeText.trim() || null,
      isActive: true,
    }));

  const shouldSaveEvent =
    (payload.category === "EVENT" || payload.hasEventDetail) &&
    Boolean(payload.eventStartsAt);

  let savedId = payload.id;

  if (payload.id) {
    await prisma.$transaction(async (tx) => {
      await tx.place.update({
        where: { id: payload.id },
        data: commonData,
      });

      if (shouldSaveEvent && payload.eventStartsAt) {
        const startsAt = new Date(payload.eventStartsAt);
        const endsAt = payload.eventEndsAt ? new Date(payload.eventEndsAt) : null;
        await tx.eventDetail.upsert({
          where: { placeId: payload.id! },
          create: {
            placeId: payload.id!,
            startsAt,
            endsAt,
            organizer: payload.eventOrganizer?.trim() || null,
            minTicketPriceKzt: Math.max(
              0,
              Math.round(Number(payload.eventMinTicketPriceKzt) || 0)
            ),
          },
          update: {
            startsAt,
            endsAt,
            organizer: payload.eventOrganizer?.trim() || null,
            minTicketPriceKzt: Math.max(
              0,
              Math.round(Number(payload.eventMinTicketPriceKzt) || 0)
            ),
          },
        });
      } else {
        await tx.eventDetail.deleteMany({
          where: { placeId: payload.id! },
        });
      }

      await tx.offer.deleteMany({ where: { placeId: payload.id! } });
      if (validOffers.length > 0) {
        await tx.offer.createMany({
          data: validOffers.map((o) => ({
            ...o,
            placeId: payload.id!,
          })),
        });
      }
    });
  } else {
    const created = await prisma.place.create({
      data: {
        ...commonData,
        eventDetail:
          shouldSaveEvent && payload.eventStartsAt
            ? {
                create: {
                  startsAt: new Date(payload.eventStartsAt),
                  endsAt: payload.eventEndsAt
                    ? new Date(payload.eventEndsAt)
                    : null,
                  organizer: payload.eventOrganizer?.trim() || null,
                  minTicketPriceKzt: Math.max(
                    0,
                    Math.round(Number(payload.eventMinTicketPriceKzt) || 0)
                  ),
                },
              }
            : undefined,
        offers:
          validOffers.length > 0
            ? {
                create: validOffers,
              }
            : undefined,
      },
    });
    savedId = created.id;
  }

  revalidatePath("/");
  revalidatePath("/places");
  if (savedId) {
    revalidatePath(`/places/${savedId}`);
  }

  return { ok: true, id: savedId };
}

export async function togglePlaceFlagAction(
  placeId: string,
  field: "isPublished" | "isPromoted"
) {
  await assertAdminApiSession();

  const existing = await prisma.place.findUnique({
    where: { id: placeId },
    select: { isPublished: true, isPromoted: true, promoLabel: true },
  });
  if (!existing) throw new Error("Запись не найдена");

  const nextValue = !existing[field];

  await prisma.place.update({
    where: { id: placeId },
    data:
      field === "isPromoted"
        ? {
            isPromoted: nextValue,
            promoLabel: nextValue ? existing.promoLabel || "Промо" : null,
          }
        : {
            isPublished: nextValue,
          },
  });

  revalidatePath("/");
  revalidatePath("/places");
  return { ok: true, value: nextValue };
}

export async function deletePlaceAction(placeId: string) {
  await assertAdminApiSession();

  await prisma.place.delete({
    where: { id: placeId },
  });

  revalidatePath("/");
  revalidatePath("/places");
  return { ok: true };
}
