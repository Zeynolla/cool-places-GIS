import { ALMATY_CONFIG, type PlaceCategory } from "@coolplaces/database/city";
import { requireAdminPageSession } from "@/lib/require-admin";
import { AdminShell } from "@/components/AdminShell";
import { PlaceForm, type PlaceFormInitialData } from "@/components/PlaceForm";

export const dynamic = "force-dynamic";

export default async function NewPlacePage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const [session, sp] = await Promise.all([
    requireAdminPageSession(),
    searchParams,
  ]);

  const initialCat: PlaceCategory =
    sp?.type === "EVENT" ||
    sp?.type === "VENUE" ||
    sp?.type === "SCENIC" ||
    sp?.type === "LANDMARK"
      ? sp.type
      : "VENUE";

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(19, 0, 0, 0);
  const defaultStartsAt = tomorrow.toISOString().slice(0, 16);

  const initialData: PlaceFormInitialData = {
    title: "",
    slug: "",
    category: initialCat,
    district: ALMATY_CONFIG.districts[0],
    shortDescription: "",
    fullDescription: "",
    lat: ALMATY_CONFIG.center.lat,
    lng: ALMATY_CONFIG.center.lng,
    address: "",
    coverImage: "",
    rating: 4.9,
    priceTier: initialCat === "EVENT" ? "MID" : "BUDGET",
    openingHours: "",
    tagsText: "",
    isPublished: true,
    isPromoted: false,
    promoLabel: "Партнёр гида",
    isPremiumOnly: false,
    hasEventDetail: initialCat === "EVENT",
    eventStartsAt: initialCat === "EVENT" ? defaultStartsAt : "",
    eventEndsAt: "",
    eventOrganizer: "",
    eventMinTicketPriceKzt: 0,
    offers: [],
  };

  return (
    <AdminShell user={session.user!}>
      <PlaceForm initialData={initialData} mode="create" />
    </AdminShell>
  );
}
