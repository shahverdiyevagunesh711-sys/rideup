"use client";

import { useState } from "react";
import type { Dict } from "@/lib/i18n";
import type { Locale, Price, Vehicle, VehicleType } from "@/lib/types";
import VehicleCard from "./VehicleCard";

export default function VehicleBrowser({
  vehicles,
  prices,
  lang,
  common,
  filterLabel,
}: {
  vehicles: Vehicle[];
  prices: Price[];
  lang: Locale;
  common: Dict["common"];
  filterLabel: string;
}) {
  const [filter, setFilter] = useState<"all" | VehicleType>("all");
  const options: { key: "all" | VehicleType; label: string }[] = [
    { key: "all", label: common.all },
    { key: "bike", label: common.bike },
    { key: "ebike", label: common.ebike },
    { key: "escooter", label: common.escooter },
  ];
  const shown = vehicles.filter((v) => filter === "all" || v.id === filter);

  return (
    <div>
      <div role="group" aria-label={filterLabel} className="mb-8 flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.key}
            type="button"
            aria-pressed={filter === o.key}
            onClick={() => setFilter(o.key)}
            className={`rounded-full px-5 py-2 text-sm font-bold transition-colors ${
              filter === o.key ? "bg-brand text-white" : "bg-white text-ink hover:bg-soft"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((v) => (
          <VehicleCard
            key={v.id}
            vehicle={v}
            price={prices.find((p) => p.vehicle === v.id)!}
            lang={lang}
            common={common}
            showSpecs
          />
        ))}
      </div>
    </div>
  );
}
