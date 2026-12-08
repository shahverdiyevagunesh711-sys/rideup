"use client";

import { useMemo, useState } from "react";
import type { Dict } from "@/lib/i18n";
import { computePrice, formatAzn } from "@/lib/pricing";
import type { Locale, Price, Vehicle, VehicleType } from "@/lib/types";

type Unit = "minutes" | "hours" | "days";
const MULT: Record<Unit, number> = { minutes: 1, hours: 60, days: 1440 };

export default function PriceCalculator({
  vehicles,
  prices,
  lang,
  dict,
}: {
  vehicles: Vehicle[];
  prices: Price[];
  lang: Locale;
  dict: Dict["vehiclesPage"];
}) {
  const [vehicle, setVehicle] = useState<VehicleType>("escooter");
  const [amount, setAmount] = useState(25);
  const [unit, setUnit] = useState<Unit>("minutes");

  const total = useMemo(() => {
    const price = prices.find((p) => p.vehicle === vehicle);
    if (!price) return 0;
    return computePrice(price, amount * MULT[unit]);
  }, [vehicle, amount, unit, prices]);

  const field =
    "w-full rounded-xl border border-white/20 bg-white/10 px-3 py-3 text-white placeholder-white/50 focus:bg-white/20";

  return (
    <section aria-labelledby="calc-title" className="rounded-[28px] bg-ink p-7 text-white sm:p-9">
      <h2 id="calc-title" className="text-2xl font-extrabold">
        {dict.calcTitle}
      </h2>
      <div className="mt-6 grid gap-5 md:grid-cols-4">
        <label className="block text-sm">
          <span className="mb-1 block text-white/70">{dict.calcVehicle}</span>
          <select className={field} value={vehicle} onChange={(e) => setVehicle(e.target.value as VehicleType)}>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id} className="text-ink">
                {v.name[lang]}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-white/70">{dict.calcDuration}</span>
          <input
            type="number"
            min={1}
            max={999}
            className={field}
            value={amount}
            onChange={(e) => setAmount(Math.max(0, Math.min(999, Number(e.target.value) || 0)))}
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-white/70">{dict.calcUnit}</span>
          <select className={field} value={unit} onChange={(e) => setUnit(e.target.value as Unit)}>
            <option className="text-ink" value="minutes">
              {dict.minutes}
            </option>
            <option className="text-ink" value="hours">
              {dict.hours}
            </option>
            <option className="text-ink" value="days">
              {dict.days}
            </option>
          </select>
        </label>
        <div className="rounded-2xl bg-white/10 p-4" aria-live="polite">
          <p className="text-sm text-white/70">{dict.estimated}</p>
          <p className="text-3xl font-extrabold text-sun">{formatAzn(total)}</p>
        </div>
      </div>
      <p className="mt-4 text-xs text-white/60">{dict.calcNote}</p>
    </section>
  );
}
