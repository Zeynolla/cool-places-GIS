"use client";

import { Crown, X, CheckCircle2, Headphones, MapPin, Sparkles } from "lucide-react";

export function PlusModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div
      data-modal-overlay="true"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-xs p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl border border-slate-200"
      >
        <div className="bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-6 text-white">
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 rounded-full bg-white/15 p-1.5 text-white hover:bg-white/25 transition"
            aria-label="Закрыть"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
            <Crown className="w-3.5 h-3.5" />
            Премиум-подписка
          </div>
          <h3 className="mt-3 text-2xl font-bold tracking-tight">
            CoolPlaces Plus · Алматы
          </h3>
          <p className="mt-1.5 text-sm text-indigo-100">
            Секретные видовые точки предгорий, авторские прогулочные маршруты и скидки у партнёров города.
          </p>
        </div>

        <div className="p-6 space-y-4">
          <div className="space-y-3 text-sm text-slate-700">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">Закрытые локации и маршруты</p>
                <p className="text-xs text-slate-500">
                  Нетуристические панорамы Каменского плато, секретные дворики и готовые треки на весь день.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Headphones className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">Аудиогиды и офлайн-доступ</p>
                <p className="text-xs text-slate-500">
                  Истории архитектуры Золотого квадрата и советского модернизма без доплат.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">Без рекламных баннеров + кешбэк</p>
                <p className="text-xs text-slate-500">
                  Чистая карта и привилегии до −20% на билеты и гастро-сеты внутри сервиса.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Ежемесячный тариф</p>
              <p className="text-xl font-bold text-slate-900">
                1 990 ₸ <span className="text-xs font-normal text-slate-500">/ мес</span>
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="w-3.5 h-3.5" />7 дней бесплатно
            </span>
          </div>

          <div className="rounded-xl bg-indigo-50/80 border border-indigo-100 px-3.5 py-2.5 text-xs text-indigo-900">
            <strong>Демо-режим MVP:</strong> модель подписки уже заложена в схему базы данных (<code>Subscription</code>) и админ-панель. Эквайринг (Kaspi Pay / Stripe) подключается на следующем этапе.
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition"
          >
            Понятно, вернуться к карте
          </button>
        </div>
      </div>
    </div>
  );
}
