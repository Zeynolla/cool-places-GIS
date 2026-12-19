import Link from "next/link";
import { PlusCircle, CalendarPlus } from "lucide-react";
import { prisma } from "@coolplaces/database";
import type { PlaceCategory } from "@coolplaces/database/city";
import { requireAdminPageSession } from "@/lib/require-admin";
import { AdminShell } from "@/components/AdminShell";
import {
  PlacesTableClient,
  type AdminPlaceRow,
} from "@/components/PlacesTableClient";

export const dynamic = "force-dynamic";

export default async function AdminPlacesListPage() {
  const session = await requireAdminPageSession();

  const places = await prisma.place.findMany({
    orderBy: [{ isPromoted: "desc" }, { updatedAt: "desc" }],
    include: {
      eventDetail: true,
      _count: {
        select: { offers: true },
      },
    },
  });

  const rows: AdminPlaceRow[] = places.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    category: p.category as PlaceCategory,
    district: p.district,
    address: p.address,
    isPublished: p.isPublished,
    isPromoted: p.isPromoted,
    promoLabel: p.promoLabel,
    isPremiumOnly: p.isPremiumOnly,
    offersCount: p._count.offers,
    eventStartsAt: p.eventDetail ? p.eventDetail.startsAt.toISOString() : null,
    updatedAt: p.updatedAt.toISOString(),
  }));

  return (
    <AdminShell user={session.user!}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Все места и ивенты Алматы
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Добавляйте новые точки, редактируйте даты событий и управляйте промо-метками
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/places/new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-600 transition"
            >
              <PlusCircle className="w-4 h-4" />
              Новое место
            </Link>
            <Link
              href="/places/new?type=EVENT"
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 transition"
            >
              <CalendarPlus className="w-4 h-4" />
              Новый ивент
            </Link>
          </div>
        </div>

        <PlacesTableClient rows={rows} />
      </div>
    </AdminShell>
  );
}
