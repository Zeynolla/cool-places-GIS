"use client";

import { useState } from "react";
import {
  X,
  Heart,
  Star,
  MapPin,
  Clock,
  CalendarDays,
  Ticket,
  CheckCircle2,
  UserCheck,
} from "lucide-react";
import {
  PRICE_TIERS,
  OFFER_TYPES,
  formatKzt,
  type OfferType,
} from "@coolplaces/database/city";
import type { SerializedPlace, SerializedOffer } from "@coolplaces/database";
import {
  CategoryBadge,
  PromotedBadge,
} from "@/components/monetization/Badges";

interface PlaceDrawerProps {
  place: SerializedPlace;
  onClose: () => void;
  isSaved: boolean;
  onToggleSave: (placeId: string) => void;
}

export function PlaceDrawer({
  place,
  onClose,
  isSaved,
  onToggleSave,
}: PlaceDrawerProps) {
  const [selectedOffer, setSelectedOffer] = useState<SerializedOffer | null>(
    null
  );

  const formatEventDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat("ru-RU", {
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  return (
    <div
      data-place-drawer="true"
      className="flex flex-col h-full max-h-full bg-white dark:bg-slate-900 rounded-t-3xl md:rounded-2xl shadow-2xl border border-slate-200/90 dark:border-slate-700/90 overflow-hidden"
    >
      {/* Cover image header */}
      <div className="relative h-48 w-full shrink-0 bg-slate-900 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={place.coverImage}
          alt={place.title}
          className="h-full w-full object-cover opacity-92"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />

        <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => onToggleSave(place.id)}
            className={`rounded-full p-2 shadow-md transition ${
              isSaved
                ? "bg-rose-500 text-white"
                : "bg-white/95 dark:bg-slate-900/90 text-slate-700 dark:text-slate-100 hover:bg-white dark:hover:bg-slate-800"
            }`}
            title={isSaved ? "Убрать из избранного" : "Сохранить в избранное"}
          >
            <Heart className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`} />
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-full bg-white/95 dark:bg-slate-900/90 backdrop-blur-xs px-3 py-1.5 text-xs font-bold text-slate-900 dark:text-slate-100 shadow-md hover:bg-white dark:hover:bg-slate-800 transition"
            aria-label="Закрыть карточку места"
          >
            <X className="w-3.5 h-3.5" />
            Закрыть
          </button>
        </div>

        <div className="absolute bottom-3 left-4 right-4">
          <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
            <CategoryBadge category={place.category} singular />
            {place.isPromoted && <PromotedBadge label={place.promoLabel} />}
          </div>
          <h2 className="text-base sm:text-lg font-bold text-white leading-snug">
            {place.title}
          </h2>
        </div>
      </div>

      {/* Scrollable details */}
      <div className="flex-1 overflow-y-auto thin-scrollbar p-4 space-y-3.5">
        {/* Rating & price tier */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 px-3.5 py-2.5 text-xs">
          <div className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span>{place.rating.toFixed(1)}</span>
            <span className="text-slate-400 font-normal">· {place.district}</span>
          </div>
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            {PRICE_TIERS[place.priceTier]?.label ?? place.priceTier}
          </span>
        </div>

        {/* Event schedule block */}
        {place.eventDetail && (
          <div className="rounded-2xl bg-rose-50/90 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-800/60 p-3.5 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-rose-800 dark:text-rose-300">
              <CalendarDays className="w-4 h-4" />
              Расписание ивента
            </div>
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Старт: {formatEventDate(place.eventDetail.startsAt)}
              {place.eventDetail.endsAt &&
                ` — до ${formatEventDate(place.eventDetail.endsAt)}`}
            </p>
            <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300 pt-0.5">
              {place.eventDetail.organizer && (
                <span className="inline-flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                  {place.eventDetail.organizer}
                </span>
              )}
              <span className="font-semibold text-rose-700 dark:text-rose-300">
                Вход: {formatKzt(place.eventDetail.minTicketPriceKzt)}
              </span>
            </div>
          </div>
        )}

        {/* Description */}
        <div className="space-y-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          <p className="font-medium text-slate-900 dark:text-slate-100">{place.shortDescription}</p>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {place.fullDescription}
          </p>
        </div>

        {/* Address & opening hours */}
        <div className="space-y-2 rounded-2xl border border-slate-200 dark:border-slate-700 p-3.5 text-xs text-slate-700 dark:text-slate-300">
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-900 dark:text-slate-100">{place.address}</p>
              <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                {place.lat.toFixed(4)}, {place.lng.toFixed(4)}
              </p>
            </div>
          </div>
          {place.openingHours && (
            <div className="flex items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
              <Clock className="w-4 h-4 text-slate-400 shrink-0" />
              <span>{place.openingHours}</span>
            </div>
          )}
        </div>

        {/* Tags */}
        {place.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {place.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Monetization Stream 3: In-app Tickets, Tours & Vouchers */}
        {place.offers.length > 0 && (
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Ticket className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                Билеты и услуги в сервисе
              </h3>
              <span className="text-[11px] text-slate-400">Мгновенный QR</span>
            </div>

            <div className="space-y-2">
              {place.offers.map((offer) => {
                const typeLabel =
                  OFFER_TYPES[offer.type as OfferType]?.label ?? offer.type;
                return (
                  <div
                    key={offer.id}
                    className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-gradient-to-br from-white to-slate-50/90 dark:from-slate-800/90 dark:to-slate-900 p-3.5 shadow-2xs hover:border-indigo-300 dark:hover:border-indigo-500 transition"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-indigo-50 dark:bg-indigo-500/20 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:text-indigo-300 uppercase">
                        {typeLabel}
                      </span>
                      {offer.badgeText && (
                        <span className="rounded-full bg-emerald-50 dark:bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                          {offer.badgeText}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                      {offer.title}
                    </p>
                    {offer.description && (
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {offer.description}
                      </p>
                    )}
                    <div className="mt-2.5 flex items-center justify-between">
                      <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {formatKzt(offer.priceKzt)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedOffer(offer)}
                        className="rounded-xl bg-slate-900 dark:bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-600 dark:hover:bg-indigo-500 transition"
                      >
                        Оформить
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Lightweight MVP Offer Preview notice */}
        {selectedOffer && (
          <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 p-3.5 text-xs text-emerald-950 dark:text-emerald-100 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4" />
                Витрина заказа (MVP)
              </span>
              <button
                type="button"
                onClick={() => setSelectedOffer(null)}
                className="text-emerald-700 dark:text-emerald-300 hover:underline text-[11px]"
              >
                Скрыть
              </button>
            </div>
            <p>
              Вы выбрали: <strong>{selectedOffer.title}</strong> за{" "}
              <strong>{formatKzt(selectedOffer.priceKzt)}</strong>.
            </p>
            <p className="text-[11px] text-emerald-800 dark:text-emerald-300/90">
              Позиция хранится в таблице <code>Offer</code> и редактируется из вашей админ-панели.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
