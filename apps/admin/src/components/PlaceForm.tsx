"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Save,
  Plus,
  Trash2,
  CalendarDays,
  Sparkles,
  Ticket,
  MapPin,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";
import {
  ALMATY_CONFIG,
  PLACE_CATEGORIES,
  PRICE_TIERS,
  OFFER_TYPES,
  type PlaceCategory,
  type PriceTier,
} from "@coolplaces/database/city";
import {
  upsertPlaceAction,
  type OfferInput,
} from "@/app/actions/admin-actions";
import { MapPinPicker } from "@/components/MapPinPicker";

export interface PlaceFormInitialData {
  id?: string;
  title: string;
  slug: string;
  category: PlaceCategory;
  district: string;
  shortDescription: string;
  fullDescription: string;
  lat: number;
  lng: number;
  address: string;
  coverImage: string;
  rating: number;
  priceTier: PriceTier;
  openingHours: string;
  tagsText: string;
  isPublished: boolean;
  isPromoted: boolean;
  promoLabel: string;
  isPremiumOnly: boolean;
  hasEventDetail: boolean;
  eventStartsAt: string;
  eventEndsAt: string;
  eventOrganizer: string;
  eventMinTicketPriceKzt: number;
  offers: OfferInput[];
}

export function PlaceForm({
  initialData,
  mode,
}: {
  initialData: PlaceFormInitialData;
  mode: "create" | "edit";
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [title, setTitle] = useState(initialData.title);
  const [slug, setSlug] = useState(initialData.slug);
  const [category, setCategory] = useState<PlaceCategory>(initialData.category);
  const [district, setDistrict] = useState(initialData.district);
  const [shortDescription, setShortDescription] = useState(
    initialData.shortDescription
  );
  const [fullDescription, setFullDescription] = useState(
    initialData.fullDescription
  );
  const [lat, setLat] = useState<number>(initialData.lat);
  const [lng, setLng] = useState<number>(initialData.lng);
  const [address, setAddress] = useState(initialData.address);
  const [coverImage, setCoverImage] = useState(initialData.coverImage);
  const [rating, setRating] = useState<number>(initialData.rating);
  const [priceTier, setPriceTier] = useState<PriceTier>(initialData.priceTier);
  const [openingHours, setOpeningHours] = useState(initialData.openingHours);
  const [tagsText, setTagsText] = useState(initialData.tagsText);
  const [isPublished, setIsPublished] = useState(initialData.isPublished);

  // Monetization
  const [isPromoted, setIsPromoted] = useState(initialData.isPromoted);
  const [promoLabel, setPromoLabel] = useState(initialData.promoLabel);
  const [isPremiumOnly, setIsPremiumOnly] = useState(initialData.isPremiumOnly);
  const [offers, setOffers] = useState<OfferInput[]>(initialData.offers);

  // Event schedule
  const [hasEventDetail, setHasEventDetail] = useState(
    initialData.hasEventDetail || initialData.category === "EVENT"
  );
  const [eventStartsAt, setEventStartsAt] = useState(initialData.eventStartsAt);
  const [eventEndsAt, setEventEndsAt] = useState(initialData.eventEndsAt);
  const [eventOrganizer, setEventOrganizer] = useState(
    initialData.eventOrganizer
  );
  const [eventMinTicketPriceKzt, setEventMinTicketPriceKzt] = useState<number>(
    initialData.eventMinTicketPriceKzt
  );

  const handleCategoryChange = (next: PlaceCategory) => {
    setCategory(next);
    if (next === "EVENT") {
      setHasEventDetail(true);
    }
  };

  const addEmptyOffer = () => {
    setOffers((prev) => [
      ...prev,
      {
        type: category === "EVENT" ? "TICKET" : "TOUR",
        title: "",
        description: "",
        priceKzt: 5000,
        badgeText: "Доступно онлайн",
      },
    ]);
  };

  const updateOffer = (
    idx: number,
    field: keyof OfferInput,
    value: string | number
  ) => {
    setOffers((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const removeOffer = (idx: number) => {
    setOffers((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (category === "EVENT" && !eventStartsAt) {
      setErrorMsg("Для категории «Ивент» укажите дату и время начала.");
      return;
    }

    startTransition(async () => {
      try {
        await upsertPlaceAction({
          id: initialData.id,
          title,
          slug,
          category,
          district,
          shortDescription,
          fullDescription,
          lat,
          lng,
          address,
          coverImage,
          rating,
          priceTier,
          openingHours,
          tags: tagsText
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          isPublished,
          isPromoted,
          promoLabel,
          isPremiumOnly,
          hasEventDetail,
          eventStartsAt: eventStartsAt || undefined,
          eventEndsAt: eventEndsAt || undefined,
          eventOrganizer,
          eventMinTicketPriceKzt,
          offers,
        });
        router.push("/places");
        router.refresh();
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "Ошибка сохранения записи"
        );
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/places"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />К списку мест и ивентов
          </Link>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            {mode === "create"
              ? category === "EVENT"
                ? "Новый ивент на карте Алматы"
                : "Новое место на карте Алматы"
              : `Редактирование: ${initialData.title}`}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <label className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="rounded border-slate-300 text-emerald-600"
            />
            Опубликовано на сайте
          </label>

          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-600 disabled:opacity-50 transition"
          >
            <Save className="w-4 h-4" />
            {isPending ? "Сохранение..." : "Сохранить на карте"}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-semibold text-rose-800">
          {errorMsg}
        </div>
      )}

      {/* Grid layout: Left main info + Right Map Picker & Monetization */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          {/* Core Info Card */}
          <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-2xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900">
              1. Основная информация и категория
            </h2>

            {/* Category selector buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(Object.keys(PLACE_CATEGORIES) as PlaceCategory[]).map((cat) => {
                const meta = PLACE_CATEGORIES[cat];
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryChange(cat)}
                    className={`rounded-xl border px-3 py-2.5 text-left transition ${
                      active
                        ? "border-slate-900 bg-slate-900 text-white shadow-xs"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-white"
                    }`}
                  >
                    <div className="text-xs font-bold">{meta.singularLabel}</div>
                    <div
                      className={`text-[10px] mt-0.5 ${
                        active ? "text-slate-300" : "text-slate-400"
                      }`}
                    >
                      {cat}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Название места или ивента *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Например: Вечерний джаз на Кок-Тобе"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  URL-слаг (авто, если пусто)
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="jazz-kok-tobe"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Короткое описание для карточки в списке *
              </label>
              <textarea
                required
                rows={2}
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="Одно-два ёмких предложения, чем интересно это место или событие..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Подробное описание / история / детали
              </label>
              <textarea
                rows={4}
                value={fullDescription}
                onChange={(e) => setFullDescription(e.target.value)}
                placeholder="Полный рассказ о локации, советы по посещению, программа события..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ценовой уровень
                </label>
                <select
                  value={priceTier}
                  onChange={(e) => setPriceTier(e.target.value as PriceTier)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium bg-white"
                >
                  {(Object.keys(PRICE_TIERS) as PriceTier[]).map((tier) => (
                    <option key={tier} value={tier}>
                      {PRICE_TIERS[tier].label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Рейтинг (1.0 – 5.0)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  max="5"
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Часы работы / сбор гостей
                </label>
                <input
                  type="text"
                  value={openingHours}
                  onChange={(e) => setOpeningHours(e.target.value)}
                  placeholder="Ежедневно 09:00 – 22:00"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ссылка на фото обложки (URL)
                </label>
                <input
                  type="url"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Теги (через запятую)
                </label>
                <input
                  type="text"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="Панорама, Кофе, Модернизм, Закат"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>
          </section>

          {/* Event Schedule Card */}
          <section className="rounded-2xl bg-white border border-rose-200 p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-rose-600" />
                <h2 className="text-sm font-bold text-slate-900">
                  2. Расписание Ивента
                </h2>
              </div>

              {category !== "EVENT" && (
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasEventDetail}
                    onChange={(e) => setHasEventDetail(e.target.checked)}
                    className="rounded border-slate-300 text-rose-600"
                  />
                  Привязать расписание события
                </label>
              )}
            </div>

            {category === "EVENT" || hasEventDetail ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Дата и время начала *
                  </label>
                  <input
                    type="datetime-local"
                    required={category === "EVENT"}
                    value={eventStartsAt}
                    onChange={(e) => setEventStartsAt(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Дата и время окончания
                  </label>
                  <input
                    type="datetime-local"
                    value={eventEndsAt}
                    onChange={(e) => setEventEndsAt(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Организатор
                  </label>
                  <input
                    type="text"
                    value={eventOrganizer}
                    onChange={(e) => setEventOrganizer(e.target.value)}
                    placeholder="Almaty Live / Музей Кастеева"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Цена входа от (₸, 0 = бесплатно)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    value={eventMinTicketPriceKzt}
                    onChange={(e) =>
                      setEventMinTicketPriceKzt(Number(e.target.value))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Это постоянная городская локация без привязки к конкретной дате. Если внутри неё проходит разовый ивент, включите галочку выше или выберите категорию «Ивент».
              </p>
            )}
          </section>

          {/* In-App Offers / Tickets Editor */}
          <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Ticket className="w-4 h-4 text-indigo-600" />
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    3. Билеты, экскурсии и ваучеры внутри карточки (₸)
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Монетизация покупок товаров и услуг внутри сервиса
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={addEmptyOffer}
                className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                Добавить услугу / билет
              </button>
            </div>

            {offers.length === 0 ? (
              <p className="text-xs text-slate-400 italic">
                У этой точки пока нет платных билетов или ваучеров.
              </p>
            ) : (
              <div className="space-y-3">
                {offers.map((offer, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                      <div className="sm:col-span-3">
                        <select
                          value={offer.type}
                          onChange={(e) =>
                            updateOffer(idx, "type", e.target.value)
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                        >
                          {Object.entries(OFFER_TYPES).map(([k, v]) => (
                            <option key={k} value={k}>
                              {v.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-5">
                        <input
                          type="text"
                          value={offer.title}
                          onChange={(e) =>
                            updateOffer(idx, "title", e.target.value)
                          }
                          placeholder="Название билета или услуги"
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <input
                          type="number"
                          min="0"
                          step="100"
                          value={offer.priceKzt}
                          onChange={(e) =>
                            updateOffer(idx, "priceKzt", Number(e.target.value))
                          }
                          placeholder="Цена ₸"
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold"
                        />
                      </div>

                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => removeOffer(idx)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-100 hover:text-rose-600"
                          title="Удалить позицию"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={offer.description}
                        onChange={(e) =>
                          updateOffer(idx, "description", e.target.value)
                        }
                        placeholder="Краткое пояснение (напр., электронный QR-вход)"
                        className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={offer.badgeText}
                        onChange={(e) =>
                          updateOffer(idx, "badgeText", e.target.value)
                        }
                        placeholder="Бейдж (Хит / −20%)"
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Interactive GIS Map Pin Picker + Ads & Subscription */}
        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-rose-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Точка на карте Алматы и адрес
              </h2>
            </div>

            <MapPinPicker
              lat={lat}
              lng={lng}
              onChange={(nextLat, nextLng) => {
                setLat(nextLat);
                setLng(nextLng);
              }}
            />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Широта (lat) *
                </label>
                <input
                  type="number"
                  step="0.00001"
                  required
                  value={lat}
                  onChange={(e) => setLat(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Долгота (lng) *
                </label>
                <input
                  type="number"
                  step="0.00001"
                  required
                  value={lng}
                  onChange={(e) => setLng(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Район Алматы
              </label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium bg-white"
              >
                {ALMATY_CONFIG.districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Точный адрес или ориентир *
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="пр. Достык, 56 (у Дворца Республики)"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </section>

          {/* Ads & Plus Monetization Flags */}
          <section className="rounded-2xl bg-white border border-amber-200 p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <h2 className="text-sm font-bold text-slate-900">
                Рекламное продвижение и подписка Plus
              </h2>
            </div>

            <label className="flex items-start gap-3 rounded-xl bg-amber-50/70 border border-amber-200/80 p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isPromoted}
                onChange={(e) => setIsPromoted(e.target.checked)}
                className="mt-0.5 rounded border-amber-400 text-amber-600"
              />
              <div className="text-xs">
                <p className="font-bold text-slate-900">
                  Встроенная реклама (Promoted-пин на карте)
                </p>
                <p className="text-slate-600 mt-0.5">
                  Выделяет точку золотым маркером на карте и поднимает в топ списка выдачи.
                </p>
              </div>
            </label>

            {isPromoted && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Текст рекламного бейджа
                </label>
                <input
                  type="text"
                  value={promoLabel}
                  onChange={(e) => setPromoLabel(e.target.value)}
                  placeholder="Партнёр гида / Главный ивент"
                  className="w-full rounded-xl border border-amber-300 px-3 py-2 text-xs"
                />
              </div>
            )}

            <label className="flex items-start gap-3 rounded-xl bg-indigo-50/70 border border-indigo-200/80 p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isPremiumOnly}
                onChange={(e) => setIsPremiumOnly(e.target.checked)}
                className="mt-0.5 rounded border-indigo-400 text-indigo-600"
              />
              <div className="text-xs">
                <p className="font-bold text-slate-900">
                  Эксклюзив подписки CoolPlaces Plus
                </p>
                <p className="text-slate-600 mt-0.5">
                  Помечает локацию короной <code>Plus</code> как секретное место для премиум-подписчиков.
                </p>
              </div>
            </label>
          </section>
        </div>
      </div>
    </form>
  );
}
