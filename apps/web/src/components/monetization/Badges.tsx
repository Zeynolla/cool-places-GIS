"use client";

import { Crown, Sparkles, Calendar, Coffee, Mountain, Landmark } from "lucide-react";
import { PLACE_CATEGORIES, type PlaceCategory } from "@coolplaces/database/city";

export function CategoryIcon({
  category,
  className = "w-3.5 h-3.5",
}: {
  category: PlaceCategory;
  className?: string;
}) {
  switch (category) {
    case "EVENT":
      return <Calendar className={className} />;
    case "VENUE":
      return <Coffee className={className} />;
    case "SCENIC":
      return <Mountain className={className} />;
    case "LANDMARK":
      return <Landmark className={className} />;
  }
}

export function CategoryBadge({
  category,
  singular = false,
}: {
  category: PlaceCategory;
  singular?: boolean;
}) {
  const meta = PLACE_CATEGORIES[category];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
      style={{
        backgroundColor: meta.bgLight,
        color: meta.textDark,
      }}
    >
      <CategoryIcon category={category} className="w-3 h-3" />
      {singular ? meta.singularLabel : meta.label}
    </span>
  );
}

export function PromotedBadge({ label }: { label?: string | null }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm">
      <Sparkles className="w-3 h-3" />
      {label || "Промо"}
    </span>
  );
}

export function PlusBadge({
  onClick,
  label = "Plus",
}: {
  onClick?: () => void;
  label?: string;
}) {
  const Component = onClick ? "button" : "span";
  return (
    <Component
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm hover:opacity-95 transition"
    >
      <Crown className="w-3 h-3" />
      {label}
    </Component>
  );
}
