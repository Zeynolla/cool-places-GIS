import Link from "next/link";
import {
  MapPin,
  Calendar,
  Sparkles,
  Users,
  PlusCircle,
  CalendarPlus,
  ArrowRight,
} from "lucide-react";
import { prisma } from "@coolplaces/database";
import { PLACE_CATEGORIES, type PlaceCategory } from "@coolplaces/database/city";
import { requireAdminPageSession } from "@/lib/require-admin";
import { AdminShell } from "@/components/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await requireAdminPageSession();

  const [
    totalPlaces,
    totalEvents,
    promotedCount,
    usersCount,
    offersCount,
    recentPlaces,
  ] = await Promise.all([
    prisma.place.count(),
    prisma.place.count({ where: { category: "EVENT" } }),
    prisma.place.count({ where: { isPromoted: true } }),
    prisma.user.count(),
    prisma.offer.count({ where: { isActive: true } }),
    prisma.place.findMany({
      orderBy: { updatedAt: "desc" },
      take: 6,
      include: { eventDetail: true },
    }),
  ]);

  const stats = [
    {
      label: "Всего точек на карте",
      value: totalPlaces,
      sub: "Места, панорамы и история Алматы",
      icon: MapPin,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Активных Ивентов",
      value: totalEvents,
      sub: "Концерты, выставки и фестивали",
      icon: Calendar,
      color: "bg-rose-50 text-rose-600",
    },
    {
      label: "Промо и услуги в витрине",
      value: `${promotedCount} / ${offersCount}`,
      sub: "Promoted-точки / Билеты и ваучеры",
      icon: Sparkles,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Пользователи (Google)",
      value: usersCount,
      sub: "Зарегистрированы через OAuth",
      icon: Users,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <AdminShell user={session.user!}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              Панель управления Алматы
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Все изменения мгновенно отображаются на интерактивной карте публичного сайта
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/places/new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-600 transition"
            >
              <PlusCircle className="w-4 h-4" />
              Добавить место
            </Link>
            <Link
              href="/places/new?type=EVENT"
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-700 transition"
            >
              <CalendarPlus className="w-4 h-4" />
              Добавить ивент
            </Link>
          </div>
        </div>

        {/* Metrics cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.label}
                className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">
                    {s.label}
                  </span>
                  <div className={`rounded-xl p-2 ${s.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-2 text-2xl font-black text-slate-900">
                  {s.value}
                </div>
                <p className="mt-0.5 text-[11px] text-slate-400">{s.sub}</p>
              </div>
            );
          })}
        </div>

        {/* Recently updated places & events */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              Недавно обновлённые места и ивенты
            </h2>
            <Link
              href="/places"
              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline"
            >
              Управлять всеми ({totalPlaces})
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {recentPlaces.map((p) => {
              const meta =
                PLACE_CATEGORIES[p.category as PlaceCategory] ??
                PLACE_CATEGORIES.LANDMARK;
              return (
                <div
                  key={p.id}
                  className="py-3 flex items-center justify-between gap-4 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                        style={{
                          backgroundColor: meta.bgLight,
                          color: meta.textDark,
                        }}
                      >
                        {meta.singularLabel}
                      </span>
                      <span className="font-bold text-slate-900">
                        {p.title}
                      </span>
                      {p.isPromoted && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                          ★ {p.promoLabel || "Промо"}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {p.district} · {p.address}
                    </p>
                  </div>

                  <Link
                    href={`/places/${p.id}`}
                    className="shrink-0 rounded-lg bg-slate-100 px-3 py-1.5 font-semibold text-slate-800 hover:bg-slate-900 hover:text-white transition"
                  >
                    Редактировать
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
