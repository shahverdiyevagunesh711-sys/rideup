import Image from "next/image";
import Link from "next/link";
import type { Dict } from "@/lib/i18n";
import { href, routes } from "@/lib/i18n";
import type { Locale, Price, Vehicle } from "@/lib/types";
import { formatAzn } from "@/lib/pricing";

export default function VehicleCard({
  vehicle,
  price,
  lang,
  common,
  showSpecs = false,
}: {
  vehicle: Vehicle;
  price: Price;
  lang: Locale;
  common: Dict["common"];
  showSpecs?: boolean;
}) {
  return (
    <article className="flex flex-col overflow-hidden rounded-[28px] bg-white shadow-[0_10px_30px_rgba(0,0,0,0.07)]">
      <div className="relative aspect-[4/3] bg-soft">
        <Image
          src={vehicle.image}
          alt={vehicle.imageAlt[lang]}
          fill
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
        {vehicle.electric && (
          <span className="absolute left-4 top-4 rounded-full bg-sun px-3 py-1 text-xs font-bold text-ink">
            {lang === "az" ? "Elektrik" : "Electric"}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <div>
          <h3 className="text-xl font-extrabold">{vehicle.name[lang]}</h3>
          <p className="text-sm text-ink/60">{vehicle.tagline[lang]}</p>
        </div>
        {showSpecs && (
          <>
            <p className="text-sm leading-relaxed text-ink/80">{vehicle.description[lang]}</p>
            <dl className="grid grid-cols-3 gap-2 text-xs">
              {vehicle.specs.map((s) => (
                <div key={s.label.en} className="rounded-xl bg-soft p-2">
                  <dt className="text-ink/60">{s.label[lang]}</dt>
                  <dd className="font-bold">{s.value[lang]}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
        <div className="mt-auto flex items-end justify-between gap-3 pt-2">
          <div>
            <p className="text-3xl font-extrabold text-brand">
              {formatAzn(price.perMinute)}
              <span className="ml-1 text-sm font-medium text-ink/50">/ {common.perMin}</span>
            </p>
            <p className="text-xs text-ink/60">
              {formatAzn(price.perHour)} / {common.perHour} · {formatAzn(price.perDay)} / {common.perDay}
            </p>
          </div>
          <Link
            href={`${href(lang, routes.reservation)}?vehicle=${vehicle.id}`}
            className="rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand"
          >
            {common.reserve}
          </Link>
        </div>
      </div>
    </article>
  );
}
