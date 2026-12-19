import { notFound } from "next/navigation";
import { prisma, parseTagsJson } from "@coolplaces/database";
import type { PlaceCategory, PriceTier } from "@coolplaces/database/city";
import { requireAdminPageSession } from "@/lib/require-admin";
import { AdminShell } from "@/components/AdminShell";
import { PlaceForm, type PlaceFormInitialData } from "@/components/PlaceForm";

export const dynamic = "force-dynamic";

function toDatetimeLocal(d?: Date | null): string {
  if (!d) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default async function EditPlacePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [session, resolvedParams] = await Promise.all([
    requireAdminPageSession(),
    params,
  ]);

  const place = await prisma.place.findUnique({
    where: { id: resolvedParams.id },
    include: {
      eventDetail: true,
      offers: {
        where: { isActive: true },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!place) {
    notFound();
  }

  const initialData: PlaceFormInitialData = {
    id: place.id,
    title: place.title,
    slug: place.slug,
    category: place.category as PlaceCategory,
    district: place.district,
    shortDescription: place.shortDescription,
    fullDescription: place.fullDescription,
    lat: place.lat,
    lng: place.lng,
    address: place.address,
    coverImage: place.coverImage,
    rating: place.rating,
    priceTier: place.priceTier as PriceTier,
    openingHours: place.openingHours || "",
    tagsText: parseTagsJson(place.tagsJson).join(", "),
    isPublished: place.isPublished,
    isPromoted: place.isPromoted,
    promoLabel: place.promoLabel || "Партнёр гида",
    isPremiumOnly: place.isPremiumOnly,
    hasEventDetail: Boolean(place.eventDetail),
    eventStartsAt: toDatetimeLocal(place.eventDetail?.startsAt),
    eventEndsAt: toDatetimeLocal(place.eventDetail?.endsAt),
    eventOrganizer: place.eventDetail?.organizer || "",
    eventMinTicketPriceKzt: place.eventDetail?.minTicketPriceKzt ?? 0,
    offers: place.offers.map((o) => ({
      type: o.type,
      title: o.title,
      description: o.description || "",
      priceKzt: o.priceKzt,
      badgeText: o.badgeText || "",
    })),
  };

  return (
    <AdminShell user={session.user!}>
      <PlaceForm initialData={initialData} mode="edit" />
    </AdminShell>
  );
}
