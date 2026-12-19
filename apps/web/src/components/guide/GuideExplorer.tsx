"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  MapPin,
  Heart,
  Star,
  Route as RouteIcon,
  Calendar,
  Crown,
  SlidersHorizontal,
  Map as MapIcon,
  List,
  Clock,
  Footprints,
  X,
} from "lucide-react";
import {
  ALMATY_CONFIG,
  PLACE_CATEGORIES,
  PRICE_TIERS,
  formatKzt,
  type PlaceCategory,
} from "@coolplaces/database/city";
import type { SerializedPlace, SerializedRoute } from "@coolplaces/database";
import { CityMap } from "@/components/map/CityMap";
import { PlaceDrawer } from "@/components/guide/PlaceDrawer";
import {
  CategoryBadge,
  CategoryIcon,
  PlusBadge,
  PromotedBadge,
} from "@/components/monetization/Badges";
import { PlusModal } from "@/components/monetization/PlusModal";
import {
  UserAuthControl,
  type SessionUserView,
} from "@/components/auth/UserAuthControl";

interface GuideExplorerProps {
  initialPlaces: SerializedPlace[];
  routes: SerializedRoute[];
  initialSavedIds: string[];
  user: SessionUserView | null;
  googleConfigured: boolean;
  adminSiteUrl: string;
}

const CATEGORY_TABS: Array<{ id: "ALL" | PlaceCategory; label: string }> = [
  { id: "ALL", label: "Все" },
  { id: "EVENT", label: "Ивенты" },
  { id: "VENUE", label: "Заведения" },
  { id: "SCENIC", label: "Красивые виды" },
  { id: "LANDMARK", label: "История" },
];

export function GuideExplorer({
  initialPlaces,
  routes,
  initialSavedIds,
  user,
  googleConfigured,
  adminSiteUrl,
}: GuideExplorerProps) {
  const [activeTab, setActiveTab] = useState<"PLACES" | "ROUTES">("PLACES");
  const [selectedCategory, setSelectedCategory] = useState<
    "ALL" | PlaceCategory
  >("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [onlyInMapBounds, setOnlyInMapBounds] = useState(false);
  const [onlySaved, setOnlySaved] = useState(false);
  const [mapBbox, setMapBbox] = useState<
    [number, number, number, number] | null
  >(null);

  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [activeRouteId, setActiveRouteId] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Set<string>>(
    () => new Set(initialSavedIds)
  );

  const [plusModalOpen, setPlusModalOpen] = useState(false);
  const [authToast, setAuthToast] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"MAP" | "LIST">("MAP");

  const activeRoute = useMemo(
    () => routes.find((r) => r.id === activeRouteId) ?? null,
    [routes, activeRouteId]
  );

  const filteredPlaces = useMemo(() => {
    return initialPlaces.filter((p) => {
      if (selectedCategory !== "ALL" && p.category !== selectedCategory) {
        return false;
      }
      if (onlySaved && !savedIds.has(p.id)) {
        return false;
      }
      if (onlyInMapBounds && mapBbox) {
        const [minLng, minLat, maxLng, maxLat] = mapBbox;
        if (
          p.lng < minLng ||
          p.lng > maxLng ||
          p.lat < minLat ||
          p.lat > maxLat
        ) {
          return false;
        }
      }
      if (searchQuery.trim().length > 0) {
        const q = searchQuery.trim().toLowerCase();
        const haystack =
          `${p.title} ${p.shortDescription} ${p.address} ${p.district} ${p.tags.join(" ")}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [
    initialPlaces,
    selectedCategory,
    onlySaved,
    savedIds,
    onlyInMapBounds,
    mapBbox,
    searchQuery,
  ]);

  const selectedPlace = useMemo(
    () => initialPlaces.find((p) => p.id === selectedPlaceId) ?? null,
    [initialPlaces, selectedPlaceId]
  );

  // Selecting another place closes the previous one and opens the new one;
  // clicking the already-open place toggles it closed.
  const handleSelectPlace = useCallback((place: SerializedPlace) => {
    setSelectedPlaceId((prev) => (prev === place.id ? null : place.id));
  }, []);

  const handleClearSelection = useCallback(() => {
    setSelectedPlaceId(null);
  }, []);

  // Close open place card on Escape OR clicking anywhere outside the card
  // (excluding clicks on another place card/marker, map zoom controls, or modals)
  useEffect(() => {
    if (!selectedPlaceId) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedPlaceId(null);
      }
    };

    const onDocumentClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Keep open when interacting inside the detail drawer or a modal
      if (
        target.closest("[data-place-drawer]") ||
        target.closest("[data-modal-overlay]")
      ) {
        return;
      }

      // Let place triggers (sidebar cards, route stop links, map markers) switch directly
      if (target.closest("[data-place-trigger]")) {
        return;
      }

      // Let MapLibre handle map clicks (so dragging/panning or clicking zoom controls doesn't prematurely close)
      if (
        target.closest(".maplibregl-map") ||
        target.closest("[data-map-controls]")
      ) {
        return;
      }

      // Clicked anywhere else (header, empty sidebar space, filter bar, backdrop) -> close
      setSelectedPlaceId(null);
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("click", onDocumentClick);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("click", onDocumentClick);
    };
  }, [selectedPlaceId]);

  const handleToggleSave = useCallback(
    async (placeId: string) => {
      if (!user) {
        setAuthToast(
          "Войдите через Google (кнопка сверху), чтобы сохранять любимые места Алматы."
        );
        setTimeout(() => setAuthToast(null), 4000);
        return;
      }

      setSavedIds((prev) => {
        const next = new Set(prev);
        if (next.has(placeId)) next.delete(placeId);
        else next.add(placeId);
        return next;
      });

      const res = await fetch("/api/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ placeId }),
      });

      if (!res.ok) {
        setSavedIds((prev) => {
          const next = new Set(prev);
          if (next.has(placeId)) next.delete(placeId);
          else next.add(placeId);
          return next;
        });
      }
    },
    [user]
  );

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-50">
      {/* Top Navbar */}
      <header className="h-14 shrink-0 bg-white border-b border-slate-200 px-4 flex items-center justify-between gap-3 z-30">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center font-black text-sm shadow-xs shrink-0">
            CP
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-slate-900 truncate">
                CoolPlaces<span className="text-indigo-600">GIS</span>
              </h1>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                {ALMATY_CONFIG.name}
              </span>
            </div>
            <p className="hidden lg:block text-[11px] text-slate-500 truncate">
              {ALMATY_CONFIG.tagline}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlusModalOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:opacity-95 transition"
          >
            <Crown className="w-3.5 h-3.5" />
            CoolPlaces Plus
          </button>

          <UserAuthControl
            user={user}
            googleConfigured={googleConfigured}
            adminSiteUrl={adminSiteUrl}
          />
        </div>
      </header>

      {/* Toast alert */}
      {authToast && (
        <div className="fixed top-16 right-4 z-50 max-w-sm rounded-2xl bg-slate-900 text-white px-4 py-3 text-xs font-medium shadow-xl flex items-center justify-between gap-3">
          <span>{authToast}</span>
          <button
            type="button"
            onClick={() => setAuthToast(null)}
            className="text-slate-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Sidebar: Always keeps Places & Routes visible so clicking another place switches immediately */}
        <aside
          className={`${
            mobileView === "MAP" ? "hidden md:flex" : "flex"
          } w-full md:w-[350px] lg:w-[400px] xl:w-[430px] shrink-0 flex-col border-r border-slate-200 bg-white z-20 h-full`}
        >
          {/* Search & Mode Switcher */}
          <div className="p-3.5 border-b border-slate-200 space-y-3 bg-white">
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("PLACES");
                  setActiveRouteId(null);
                }}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition ${
                  activeTab === "PLACES"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <MapPin className="w-3.5 h-3.5 text-indigo-600" />
                Места и Ивенты ({filteredPlaces.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("ROUTES")}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition ${
                  activeTab === "ROUTES"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <RouteIcon className="w-3.5 h-3.5 text-violet-600" />
                Маршруты ({routes.length})
              </button>
            </div>

            {activeTab === "PLACES" && (
              <>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Поиск: кофе, джаз, Медеу, модернизм..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-8 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-500 focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto thin-scrollbar pb-0.5">
                  {CATEGORY_TABS.map((tab) => {
                    const isActive = selectedCategory === tab.id;
                    const color =
                      tab.id === "ALL"
                        ? "#0f172a"
                        : PLACE_CATEGORIES[tab.id].color;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setSelectedCategory(tab.id)}
                        className={`shrink-0 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold border transition ${
                          isActive
                            ? "text-white border-transparent shadow-2xs"
                            : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                        }`}
                        style={isActive ? { backgroundColor: color } : undefined}
                      >
                        {tab.id !== "ALL" && (
                          <CategoryIcon
                            category={tab.id}
                            className="w-3 h-3"
                          />
                        )}
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px]">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-600 select-none">
                    <input
                      type="checkbox"
                      checked={onlyInMapBounds}
                      onChange={(e) => setOnlyInMapBounds(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <SlidersHorizontal className="w-3 h-3 text-slate-400" />
                    В области карты
                  </label>

                  <button
                    type="button"
                    onClick={() => setOnlySaved((v) => !v)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold transition ${
                      onlySaved
                        ? "bg-rose-100 text-rose-700"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <Heart
                      className={`w-3 h-3 ${
                        onlySaved ? "fill-rose-600 text-rose-600" : ""
                      }`}
                    />
                    Избранное ({savedIds.size})
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Scrollable Feed */}
          <div className="flex-1 overflow-y-auto thin-scrollbar p-3 space-y-2.5 bg-slate-50/70">
            {activeTab === "PLACES" ? (
              filteredPlaces.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center space-y-2">
                  <p className="text-sm font-bold text-slate-800">
                    Ничего не найдено
                  </p>
                  <p className="text-xs text-slate-500">
                    Попробуйте сбросить фильтры или отдалить карту Алматы.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory("ALL");
                      setSearchQuery("");
                      setOnlyInMapBounds(false);
                      setOnlySaved(false);
                    }}
                    className="mt-2 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    Сбросить фильтры
                  </button>
                </div>
              ) : (
                filteredPlaces.map((place) => {
                  const isSaved = savedIds.has(place.id);
                  const isActive = place.id === selectedPlaceId;
                  return (
                    <article
                      key={place.id}
                      data-place-trigger={place.id}
                      onClick={() => handleSelectPlace(place)}
                      className={`group cursor-pointer rounded-2xl bg-white border transition overflow-hidden ${
                        isActive
                          ? "border-indigo-600 ring-2 ring-indigo-500/25 shadow-md"
                          : place.isPromoted
                            ? "border-amber-300/90 ring-1 ring-amber-200/60 shadow-2xs hover:shadow-md"
                            : "border-slate-200/90 shadow-2xs hover:border-indigo-300 hover:shadow-md"
                      }`}
                    >
                      <div className="flex gap-3 p-2.5">
                        <div className="relative h-[84px] w-[84px] shrink-0 rounded-xl overflow-hidden bg-slate-200">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={place.coverImage}
                            alt={place.title}
                            className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleSave(place.id);
                            }}
                            className={`absolute top-1.5 right-1.5 rounded-full p-1.5 shadow-xs transition ${
                              isSaved
                                ? "bg-rose-500 text-white"
                                : "bg-white/90 text-slate-700 hover:bg-white"
                            }`}
                            aria-label="Сохранить"
                          >
                            <Heart
                              className={`w-3 h-3 ${
                                isSaved ? "fill-current" : ""
                              }`}
                            />
                          </button>
                        </div>

                        <div className="min-w-0 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-1 mb-1">
                              <CategoryBadge
                                category={place.category}
                                singular
                              />
                              {place.isPromoted && (
                                <PromotedBadge label={place.promoLabel} />
                              )}
                              {place.isPremiumOnly && <PlusBadge />}
                            </div>

                            <h3
                              className={`text-sm font-bold leading-snug line-clamp-1 transition ${
                                isActive
                                  ? "text-indigo-600"
                                  : "text-slate-900 group-hover:text-indigo-600"
                              }`}
                            >
                              {place.title}
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                              {place.shortDescription}
                            </p>
                          </div>

                          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                            <div className="flex items-center gap-2">
                              <span className="inline-flex items-center gap-0.5 font-bold text-slate-800">
                                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                {place.rating.toFixed(1)}
                              </span>
                              <span>·</span>
                              <span>{PRICE_TIERS[place.priceTier]?.short}</span>
                            </div>

                            {place.eventDetail ? (
                              <span className="inline-flex items-center gap-1 font-semibold text-rose-600">
                                <Calendar className="w-3 h-3" />
                                {formatKzt(place.eventDetail.minTicketPriceKzt)}
                              </span>
                            ) : place.offers.length > 0 ? (
                              <span className="font-semibold text-indigo-600">
                                от {formatKzt(place.offers[0].priceKzt)}
                              </span>
                            ) : (
                              <span className="truncate max-w-[110px]">
                                {place.district.replace(" район", "")}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })
              )
            ) : (
              /* Curated Walking Routes Tab */
              <div className="space-y-3">
                {routes.map((route) => {
                  const isActive = route.id === activeRouteId;
                  return (
                    <div
                      key={route.id}
                      className={`rounded-2xl bg-white border p-4 transition shadow-2xs ${
                        isActive
                          ? "border-indigo-600 ring-2 ring-indigo-100"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-indigo-600">
                          <Footprints className="w-3.5 h-3.5" />
                          Маршрут · {route.stops.length} точек
                        </span>
                        {route.isPremium && (
                          <PlusBadge
                            onClick={() => setPlusModalOpen(true)}
                            label="Plus гид"
                          />
                        )}
                      </div>

                      <h3 className="text-sm font-bold text-slate-900">
                        {route.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                        {route.description}
                      </p>

                      <div className="mt-2.5 flex items-center gap-3 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />~
                          {Math.round((route.durationMinutes / 60) * 10) / 10} ч
                        </span>
                        <span>·</span>
                        <span>{route.distanceKm} км</span>
                      </div>

                      <ol className="mt-3 space-y-1.5 border-t border-slate-100 pt-2.5">
                        {route.stops.map((stop) => (
                          <li
                            key={stop.id}
                            className="flex items-start gap-2 text-xs"
                          >
                            <span
                              className={`mt-0.5 h-4 w-4 shrink-0 rounded-full text-[10px] font-bold text-white flex items-center justify-center ${
                                route.isPremium
                                  ? "bg-violet-600"
                                  : "bg-indigo-600"
                              }`}
                            >
                              {stop.orderIndex}
                            </span>
                            <button
                              type="button"
                              data-place-trigger={stop.place.id}
                              onClick={() => {
                                setActiveRouteId(route.id);
                                setSelectedPlaceId(stop.place.id);
                              }}
                              className={`text-left font-medium transition ${
                                selectedPlaceId === stop.place.id
                                  ? "text-indigo-600 font-bold"
                                  : "text-slate-800 hover:text-indigo-600"
                              }`}
                            >
                              {stop.place.title}
                            </button>
                          </li>
                        ))}
                      </ol>

                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveRouteId(isActive ? null : route.id)
                          }
                          className={`flex-1 rounded-xl py-2 text-xs font-semibold transition ${
                            isActive
                              ? "bg-slate-900 text-white"
                              : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                          }`}
                        >
                          {isActive
                            ? "Скрыть линию с карты"
                            : "Показать маршрут на карте"}
                        </button>
                        {route.isPremium && (
                          <button
                            type="button"
                            onClick={() => setPlusModalOpen(true)}
                            className="rounded-xl border border-violet-200 bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700 hover:bg-violet-100"
                          >
                            Plus
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>

        {/* Right Side: Interactive MapLibre GL Map + Floating Place Detail Card */}
        <main
          className={`${
            mobileView === "LIST" ? "hidden md:block" : "block"
          } flex-1 h-full relative isolate z-10`}
        >
          <CityMap
            places={filteredPlaces}
            selectedPlaceId={selectedPlaceId}
            onSelectPlace={(p) => {
              setSelectedPlaceId((prev) => (prev === p.id ? null : p.id));
            }}
            onClearSelection={handleClearSelection}
            activeRoute={activeRoute}
            onBoundsChange={setMapBbox}
          />
        </main>

        {/* Floating / Bottom-sheet Place Detail Panel */}
        {selectedPlace && (
          <>
            {/* Mobile backdrop: tap anywhere outside to close */}
            <div
              onClick={handleClearSelection}
              className="md:hidden fixed inset-0 bg-slate-950/35 z-30"
              aria-hidden="true"
            />
            <div className="fixed inset-x-0 bottom-0 h-[76vh] z-40 md:z-40 md:absolute md:inset-x-auto md:left-[362px] lg:left-[412px] xl:left-[442px] md:top-3 md:bottom-3 md:h-auto md:w-[360px] lg:w-[390px]">
              <PlaceDrawer
                key={selectedPlace.id}
                place={selectedPlace}
                onClose={handleClearSelection}
                isSaved={savedIds.has(selectedPlace.id)}
                onToggleSave={handleToggleSave}
                onOpenPlusModal={() => setPlusModalOpen(true)}
              />
            </div>
          </>
        )}

        {/* Mobile Floating View Switcher (below md breakpoint) */}
        {!selectedPlace && (
          <div className="md:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1 rounded-full bg-slate-900 p-1 text-white shadow-xl">
            <button
              type="button"
              onClick={() => setMobileView("MAP")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                mobileView === "MAP"
                  ? "bg-white text-slate-900"
                  : "text-slate-200"
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              Карта
            </button>
            <button
              type="button"
              onClick={() => setMobileView("LIST")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                mobileView === "LIST"
                  ? "bg-white text-slate-900"
                  : "text-slate-200"
              }`}
            >
              <List className="w-3.5 h-3.5" />
              Список
            </button>
          </div>
        )}
      </div>

      <PlusModal
        open={plusModalOpen}
        onClose={() => setPlusModalOpen(false)}
      />
    </div>
  );
}
