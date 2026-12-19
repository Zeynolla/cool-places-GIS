"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Pencil,
  Trash2,
  Sparkles,
  Eye,
  EyeOff,
  Crown,
  Calendar,
} from "lucide-react";
import {
  PLACE_CATEGORIES,
  type PlaceCategory,
} from "@coolplaces/database/city";
import {
  deletePlaceAction,
  togglePlaceFlagAction,
} from "@/app/actions/admin-actions";

export interface AdminPlaceRow {
  id: string;
  title: string;
  slug: string;
  category: PlaceCategory;
  district: string;
  address: string;
  isPublished: boolean;
  isPromoted: boolean;
  promoLabel: string | null;
  isPremiumOnly: boolean;
  offersCount: number;
  eventStartsAt: string | null;
  updatedAt: string;
}

export function PlacesTableClient({ rows }: { rows: AdminPlaceRow[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState<"ALL" | PlaceCategory>("ALL");

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (catFilter !== "ALL" && r.category !== catFilter) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        if (
          !`${r.title} ${r.address} ${r.district}`.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [rows, catFilter, query]);

  const handleToggle = (id: string, field: "isPublished" | "isPromoted") => {
    startTransition(async () => {
      await togglePlaceFlagAction(id, field);
      router.refresh();
    });
  };

  const handleDelete = (id: string, title: string) => {
    if (!window.confirm(`Удалить «${title}» с карты Алматы?`)) return;
    startTransition(async () => {
      await deletePlaceAction(id);
      router.refresh();
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white border border-slate-200 p-3.5">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по названию, улице или району..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-xs focus:bg-white focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["ALL", "EVENT", "VENUE", "SCENIC", "LANDMARK"] as const).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  catFilter === cat
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {cat === "ALL"
                  ? `Все (${rows.length})`
                  : PLACE_CATEGORIES[cat].label}
              </button>
            )
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl bg-white border border-slate-200 shadow-2xs">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="py-3 px-4">Название и адрес</th>
              <th className="py-3 px-3">Категория</th>
              <th className="py-3 px-3">Монетизация</th>
              <th className="py-3 px-3">Статус</th>
              <th className="py-3 px-4 text-right">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {filtered.map((row) => {
              const meta = PLACE_CATEGORIES[row.category];
              return (
                <tr
                  key={row.id}
                  className="hover:bg-slate-50/80 transition"
                >
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{row.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {row.district} · {row.address}
                    </div>
                    {row.eventStartsAt && (
                      <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 mt-1">
                        <Calendar className="w-3 h-3" />
                        {new Intl.DateTimeFormat("ru-RU", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        }).format(new Date(row.eventStartsAt))}
                      </div>
                    )}
                  </td>

                  <td className="py-3 px-3">
                    <span
                      className="inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                      style={{
                        backgroundColor: meta.bgLight,
                        color: meta.textDark,
                      }}
                    >
                      {meta.singularLabel}
                    </span>
                  </td>

                  <td className="py-3 px-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleToggle(row.id, "isPromoted")}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold border transition ${
                          row.isPromoted
                            ? "bg-amber-100 border-amber-300 text-amber-800"
                            : "bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-700"
                        }`}
                        title="Переключить рекламное промо-выделение"
                      >
                        <Sparkles className="w-3 h-3" />
                        {row.isPromoted ? row.promoLabel || "Промо" : "Без промо"}
                      </button>

                      {row.isPremiumOnly && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-violet-800">
                          <Crown className="w-3 h-3" />
                          Plus
                        </span>
                      )}

                      {row.offersCount > 0 && (
                        <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                          Услуг: {row.offersCount}
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-3 px-3">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleToggle(row.id, "isPublished")}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                        row.isPublished
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {row.isPublished ? (
                        <>
                          <Eye className="w-3 h-3" /> На карте
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3 h-3" /> Черновик
                        </>
                      )}
                    </button>
                  </td>

                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Link
                        href={`/places/${row.id}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-indigo-600 hover:text-white transition"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Изменить
                      </Link>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleDelete(row.id, row.title)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                        title="Удалить"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
