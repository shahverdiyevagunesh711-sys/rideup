"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Dict } from "@/lib/i18n";
import { href, routes } from "@/lib/i18n";
import type { Locale, Station, VehicleType } from "@/lib/types";

const StationMap = dynamic(() => import("./StationMap"), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center rounded-3xl bg-soft text-sm text-ink/60">…</div>,
});

const sum = (s: Station) => s.available.bike + s.available.ebike + s.available.escooter;

export default function StationsExplorer({
  stations,
  lang,
  dict,
  common,
}: {
  stations: Station[];
  lang: Locale;
  dict: Dict["stationsPage"];
  common: Dict["common"];
}) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<"all" | VehicleType>("all");
  const [selectedId, setSelectedId] = useState<string | undefined>();

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stations.filter((s) => {
      const matchQ = !q || s.name.toLowerCase().includes(q) || s.district.toLowerCase().includes(q);
      const matchT = type === "all" || s.available[type] > 0;
      return matchQ && matchT;
    });
  }, [stations, query, type]);

  const selected = stations.find((s) => s.id === selectedId);
  const types: { key: "all" | VehicleType; label: string }[] = [
    { key: "all", label: common.all },
    { key: "bike", label: common.bike },
    { key: "ebike", label: common.ebike },
    { key: "escooter", label: common.escooter },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
      <div className="flex min-h-0 flex-col">
        <label className="block">
          <span className="sr-only">{dict.searchPlaceholder}</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.searchPlaceholder}
            className="w-full rounded-2xl border border-ink/15 bg-white px-4 py-3"
          />
        </label>
        <div role="group" aria-label={common.vehicles} className="mt-3 flex flex-wrap gap-2">
          {types.map((t) => (
            <button
              key={t.key}
              type="button"
              aria-pressed={type === t.key}
              onClick={() => setType(t.key)}
              className={`rounded-full px-4 py-1.5 text-sm font-bold ${
                type === t.key ? "bg-brand text-white" : "bg-white hover:bg-soft"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm text-ink/60" aria-live="polite">
          {shown.length} {dict.results}
        </p>

        {selected && (
          <div className="mt-3 rounded-2xl border-2 border-brand bg-white p-4">
            <p className="text-xs font-bold uppercase text-brand">{dict.selected}</p>
            <p className="text-lg font-extrabold">{selected.name}</p>
            <p className="text-sm text-ink/60">
              {selected.district} · {dict.capacity}: {selected.capacity}
            </p>
            <ul className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
              <li className="rounded-full bg-soft px-3 py-1">
                {common.bike}: {selected.available.bike}
              </li>
              <li className="rounded-full bg-soft px-3 py-1">
                {common.ebike}: {selected.available.ebike}
              </li>
              <li className="rounded-full bg-soft px-3 py-1">
                {common.escooter}: {selected.available.escooter}
              </li>
            </ul>
            <Link
              href={`${href(lang, routes.reservation)}?station=${selected.id}`}
              className="mt-3 inline-block rounded-full bg-brand px-5 py-2 text-sm font-bold text-white hover:bg-brand-dark"
            >
              {dict.reserveHere}
            </Link>
          </div>
        )}

        <ul className="mt-3 max-h-[420px] space-y-2 overflow-y-auto pr-1 lg:max-h-[460px]">
          {shown.length === 0 && (
            <li className="rounded-2xl bg-white p-5 text-sm">
              {dict.none}{" "}
              <button
                type="button"
                className="font-bold text-brand underline"
                onClick={() => {
                  setQuery("");
                  setType("all");
                }}
              >
                {dict.clear}
              </button>
            </li>
          )}
          {shown.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => setSelectedId(s.id)}
                aria-pressed={s.id === selectedId}
                className={`flex w-full items-center justify-between gap-3 rounded-2xl bg-white p-4 text-left transition-shadow hover:shadow-md ${
                  s.id === selectedId ? "ring-2 ring-brand" : ""
                }`}
              >
                <span>
                  <span className="block font-bold">{s.name}</span>
                  <span className="text-xs text-ink/60">{s.district}</span>
                </span>
                <span className="text-right text-sm">
                  <span className={`font-extrabold ${sum(s) === 0 ? "text-ink/40" : "text-brand"}`}>{sum(s)}</span>{" "}
                  <span className="text-xs text-ink/60">{common.vehicles}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="h-[420px] overflow-hidden rounded-3xl border border-ink/10 lg:h-[640px]" role="region" aria-label={dict.mapLabel}>
        <StationMap stations={shown} selectedId={selectedId} onSelect={setSelectedId} />
      </div>
    </div>
  );
}
