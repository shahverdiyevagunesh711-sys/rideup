"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { createReservation } from "@/app/(site)/actions";
import type { Dict } from "@/lib/i18n";
import { href } from "@/lib/i18n";
import { computePrice, formatAzn } from "@/lib/pricing";
import type { Locale, Price, Station, Vehicle, VehicleType } from "@/lib/types";

type Unit = "minutes" | "hours" | "days";
const MULT: Record<Unit, number> = { minutes: 1, hours: 60, days: 1440 };
type Errors = Partial<Record<string, string>>;

const input =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 aria-[invalid=true]:border-red-600 aria-[invalid=true]:bg-red-50";

export default function ReservationForm({
  vehicles,
  prices,
  stations,
  lang,
  dict,
  account,
  user,
}: {
  vehicles: Vehicle[];
  prices: Price[];
  stations: Station[];
  lang: Locale;
  dict: Dict["reservation"];
  account: Dict["account"];
  user: { name: string; email: string } | null;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState("");
  const sp = useSearchParams();
  const initialStation = stations.find((s) => s.id === sp.get("station"));
  const qVehicle = sp.get("vehicle");
  const initialVehicle = (vehicles.find((v) => v.id === qVehicle)?.id ?? "") as VehicleType | "";

  const [vehicle, setVehicle] = useState<VehicleType | "">(initialVehicle);
  const [stationId, setStationId] = useState(initialStation?.id ?? "");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [amount, setAmount] = useState(30);
  const [unit, setUnit] = useState<Unit>("minutes");
  const [age, setAge] = useState(false);
  const [terms, setTerms] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState(false);

  const stationOptions = useMemo(
    () => stations.filter((s) => (vehicle ? s.available[vehicle] > 0 : true)),
    [stations, vehicle],
  );

  const total = useMemo(() => {
    const p = prices.find((x) => x.vehicle === vehicle);
    return p ? computePrice(p, amount * MULT[unit]) : 0;
  }, [prices, vehicle, amount, unit]);

  function validate(): Errors {
    const e: Errors = {};
    const er = dict.errors;
    if (!vehicle) e.vehicle = er.vehicle;
    if (!stationId) e.station = er.station;
    if (!date) e.date = er.date;
    if (!time) e.time = er.time;
    if (!(amount >= 1)) e.duration = er.duration;
    if (!age) e.age = er.age;
    if (!terms) e.terms = er.terms;
    return e;
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (honeypot || busy) return; // bot
    setServerError("");
    if (!user) {
      setServerError(account.needLogin);
      return;
    }
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    setBusy(true);
    try {
      const res = await createReservation({ vehicle, stationId, date, time, minutes: amount * MULT[unit] });
      if (res.ok) {
        setDone(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (res.reason === "login") {
        router.push(`/${lang}/account`);
      } else {
        setServerError(res.reason === "limit" ? account.reserveTooMany : account.reserveFailed);
      }
    } catch {
      setServerError(account.reserveFailed);
    } finally {
      setBusy(false);
    }
  }

  const err = (id: string) =>
    errors[id] ? (
      <p id={`${id}-err`} role="alert" className="mt-1 text-sm font-medium text-red-700">
        {errors[id]}
      </p>
    ) : null;

  const vehicleName = vehicles.find((v) => v.id === vehicle)?.name[lang];
  const station = stations.find((s) => s.id === stationId);

  if (done) {
    return (
      <div className="mx-auto max-w-xl rounded-[28px] bg-white p-8 text-center shadow-[0_10px_30px_rgba(0,0,0,0.07)]" role="status">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-sun text-2xl font-extrabold">✓</div>
        <h2 className="mt-4 text-2xl font-extrabold">{dict.successTitle}</h2>
        <p className="mt-2 text-ink/70">{dict.successText}</p>
        <dl className="mt-6 space-y-2 rounded-2xl bg-soft p-5 text-left text-sm">
          <div className="flex justify-between"><dt>{dict.s1}</dt><dd className="font-bold">{vehicleName}</dd></div>
          <div className="flex justify-between"><dt>{dict.s2}</dt><dd className="font-bold">{station?.name}</dd></div>
          <div className="flex justify-between"><dt>{dict.date}</dt><dd className="font-bold">{date} {time}</dd></div>
          <div className="flex justify-between"><dt>{dict.total}</dt><dd className="font-extrabold text-brand">{formatAzn(total)}</dd></div>
        </dl>
        <button
          type="button"
          onClick={() => {
            setDone(false);
            setVehicle("");
            setStationId("");
          }}
          className="mt-6 rounded-full bg-ink px-6 py-3 font-bold text-white hover:bg-brand"
        >
          {dict.newReservation}
        </button>
        <p className="mt-4 text-xs text-ink/60">
          <Link href={href(lang, "")} className="underline">RideUp</Link>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div className="space-y-8">
        {/* honeypot */}
        <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Website
            <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
          </label>
        </div>

        <fieldset className="rounded-3xl bg-white p-6">
          <legend className="px-2 text-lg font-extrabold">{dict.s1}</legend>
          <div className="mt-2 grid gap-3 sm:grid-cols-3">
            {vehicles.map((v) => (
              <label
                key={v.id}
                className={`cursor-pointer rounded-2xl border-2 p-4 text-sm transition-colors ${
                  vehicle === v.id ? "border-brand bg-soft" : "border-ink/10 hover:border-ink/30"
                }`}
              >
                <input
                  type="radio"
                  name="vehicle"
                  value={v.id}
                  checked={vehicle === v.id}
                  onChange={() => {
                    setVehicle(v.id);
                    setStationId("");
                  }}
                  className="sr-only"
                />
                <span className="block font-bold">{v.name[lang]}</span>
                <span className="text-ink/60">{v.tagline[lang]}</span>
              </label>
            ))}
          </div>
          {err("vehicle")}
        </fieldset>

        <fieldset className="rounded-3xl bg-white p-6">
          <legend className="px-2 text-lg font-extrabold">{dict.s2}</legend>
          <label className="mt-2 block text-sm">
            <span className="mb-1 block font-medium">{dict.chooseStation}</span>
            <select
              className={input}
              value={stationId}
              onChange={(e) => setStationId(e.target.value)}
              aria-invalid={!!errors.station}
              aria-describedby={errors.station ? "station-err" : undefined}
            >
              <option value="">—</option>
              {stationOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.district}){vehicle ? `, ${s.available[vehicle]}` : ""}
                </option>
              ))}
            </select>
          </label>
          <p className="mt-2 text-xs text-ink/60">{dict.onlyWithVehicle}</p>
          {err("station")}
        </fieldset>

        <fieldset className="rounded-3xl bg-white p-6">
          <legend className="px-2 text-lg font-extrabold">{dict.s3}</legend>
          <div className="mt-2 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1 block font-medium">{dict.date}</span>
              <input type="date" className={input} value={date} onChange={(e) => setDate(e.target.value)} aria-invalid={!!errors.date} aria-describedby={errors.date ? "date-err" : undefined} />
              {err("date")}
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium">{dict.time}</span>
              <input type="time" className={input} value={time} onChange={(e) => setTime(e.target.value)} aria-invalid={!!errors.time} aria-describedby={errors.time ? "time-err" : undefined} />
              {err("time")}
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium">{dict.duration}</span>
              <input
                type="number"
                min={1}
                max={999}
                className={input}
                value={amount}
                onChange={(e) => setAmount(Math.max(0, Math.min(999, Number(e.target.value) || 0)))}
                aria-invalid={!!errors.duration}
                aria-describedby={errors.duration ? "duration-err" : undefined}
              />
              {err("duration")}
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium">{dict.unit}</span>
              <select className={input} value={unit} onChange={(e) => setUnit(e.target.value as Unit)}>
                <option value="minutes">{dict.minutes}</option>
                <option value="hours">{dict.hours}</option>
                <option value="days">{dict.days}</option>
              </select>
            </label>
          </div>
        </fieldset>

        <fieldset className="rounded-3xl bg-white p-6">
          <legend className="px-2 text-lg font-extrabold">{dict.s4}</legend>
          {user ? (
            <p className="mt-2 rounded-2xl bg-soft px-4 py-3 text-sm">
              <span className="font-bold">{user.name}</span> · {user.email}
            </p>
          ) : (
            <div className="mt-2 rounded-2xl bg-soft p-4 text-sm">
              <p className="font-medium">{account.needLogin}</p>
              <Link href={`/${lang}/account`} className="mt-3 inline-block rounded-full bg-brand px-5 py-2 font-bold text-white hover:bg-brand-dark">
                {account.signIn} / {account.register}
              </Link>
            </div>
          )}
          <div className="mt-4 space-y-3 text-sm">
            <label className="flex items-start gap-3">
              <input type="checkbox" className="mt-1 h-4 w-4 accent-brand" checked={age} onChange={(e) => setAge(e.target.checked)} />
              <span>{dict.age}</span>
            </label>
            {err("age")}
            <label className="flex items-start gap-3">
              <input type="checkbox" className="mt-1 h-4 w-4 accent-brand" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
              <span>{dict.terms}</span>
            </label>
            {err("terms")}
          </div>
        </fieldset>
      </div>

      <aside className="h-fit rounded-3xl bg-ink p-6 text-white lg:sticky lg:top-24">
        <h2 className="text-lg font-extrabold">{dict.summary}</h2>
        <dl className="mt-4 space-y-2 text-sm text-white/80">
          <div className="flex justify-between gap-3"><dt>{dict.s1.replace(/^\d\.\s*/, "")}</dt><dd className="text-right font-bold text-white">{vehicleName ?? "—"}</dd></div>
          <div className="flex justify-between gap-3"><dt>{dict.s2.replace(/^\d\.\s*/, "")}</dt><dd className="text-right font-bold text-white">{station?.name ?? "—"}</dd></div>
          <div className="flex justify-between gap-3"><dt>{dict.duration}</dt><dd className="text-right font-bold text-white">{amount} {dict[unit]}</dd></div>
        </dl>
        <div className="mt-5 border-t border-white/15 pt-4">
          <p className="text-sm text-white/70">{dict.total}</p>
          <p className="text-4xl font-extrabold text-sun" aria-live="polite">{formatAzn(total)}</p>
        </div>
        {serverError && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{serverError}</p>}
        <button type="submit" disabled={busy} className="mt-5 w-full rounded-full bg-brand px-6 py-3.5 font-bold text-white transition-colors hover:bg-brand-dark disabled:opacity-60">
          {dict.pay}
        </button>
        <p className="mt-2 text-xs font-bold text-sun">{dict.testMode}</p>
      </aside>
    </form>
  );
}
