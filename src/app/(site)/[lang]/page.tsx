import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import VehicleCard from "@/components/VehicleCard";
import { getPrices, getReviews, getStations, getVehicles } from "@/lib/data";
import { getDictionary, hasLocale, href, routes } from "@/lib/i18n";

// Data comes from the database; refresh the cached page at most once a minute.
export const revalidate = 60;

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const h = dict.home;
  const [vehicles, prices, reviews, stations] = await Promise.all([
    getVehicles(),
    getPrices(),
    getReviews(),
    getStations(),
  ]);
  const totalVehicles = stations.reduce(
    (n, s) => n + s.available.bike + s.available.ebike + s.available.escooter,
    0,
  );

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden rounded-b-[40px] bg-ink text-white">
        <Image
          src="/images/baku-skyline.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover opacity-60"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/80 to-transparent" />
        <div aria-hidden className="absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-brand/90 sm:h-[460px] sm:w-[460px]" />
        <div aria-hidden className="absolute -bottom-16 right-32 -z-10 hidden h-48 w-48 rounded-full bg-sun md:block" />
        <div className="mx-auto max-w-6xl px-5 pb-20 pt-20 sm:pt-28">
          <h1 className="max-w-2xl text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-7xl">
            {h.heroTitle}
          </h1>
          <p className="mt-6 max-w-lg text-lg text-white/85 sm:text-xl">{h.heroText}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={href(lang, routes.stations)}
              className="rounded-full bg-brand px-8 py-4 text-lg font-bold text-white transition-colors hover:bg-brand-dark"
            >
              {dict.common.findStation}
            </Link>
            <Link
              href={href(lang, routes.vehicles)}
              className="rounded-full border-2 border-white px-8 py-4 text-lg font-bold text-white transition-colors hover:bg-white hover:text-ink"
            >
              {dict.common.seePrices}
            </Link>
          </div>
          <dl className="mt-12 flex flex-wrap gap-x-10 gap-y-4">
            {h.stats.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span className="block text-3xl font-extrabold text-sun">{s.value}</span>
                  <span className="text-sm text-white/80">{s.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-5 py-20" aria-labelledby="how">
        <h2 id="how" className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          {h.howTitle}
        </h2>
        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {h.steps.map((s, i) => (
            <li key={s.t} className="rounded-[28px] bg-white p-7 shadow-[0_10px_30px_rgba(0,0,0,0.06)]">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-brand text-lg font-extrabold text-white">
                {i + 1}
              </span>
              <h3 className="mt-4 text-xl font-extrabold">{s.t}</h3>
              <p className="mt-2 text-ink/70">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Vehicles */}
      <section className="mx-auto max-w-6xl px-5 pb-20" aria-labelledby="veh">
        <h2 id="veh" className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          {h.vehiclesTitle}
        </h2>
        <p className="mt-2 text-ink/70">{h.vehiclesSub}</p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((v) => (
            <VehicleCard
              key={v.id}
              vehicle={v}
              price={prices.find((p) => p.vehicle === v.id)!}
              lang={lang}
              common={dict.common}
            />
          ))}
        </div>
        <p className="mt-4 text-xs text-ink/50">{dict.common.sampleNote}</p>
      </section>

      {/* Stations teaser */}
      <section className="mx-auto max-w-6xl px-5 pb-20" aria-labelledby="stn">
        <div className="grid overflow-hidden rounded-[32px] bg-white shadow-[0_10px_30px_rgba(0,0,0,0.06)] md:grid-cols-2">
          <div className="relative min-h-64">
            <Image
              src="/images/baku-caspian.jpg"
              alt={lang === "az" ? "Bakı buxtası və sahil xətti" : "Baku bay and waterfront"}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="p-8 sm:p-12">
            <h2 id="stn" className="text-3xl font-extrabold tracking-tight">
              {h.stationsTitle}
            </h2>
            <p className="mt-4 text-ink/75">{h.stationsText}</p>
            <p className="mt-4 text-sm font-bold text-brand">
              {stations.length} {dict.nav.stations.toLowerCase()} · {totalVehicles} {dict.common.vehicles}
            </p>
            <Link
              href={href(lang, routes.stations)}
              className="mt-6 inline-block rounded-full bg-brand px-7 py-3 font-bold text-white hover:bg-brand-dark"
            >
              {dict.common.findStation}
            </Link>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="mx-auto max-w-6xl px-5 pb-20" aria-labelledby="about">
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <h2 id="about" className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              {h.aboutTitle}
            </h2>
            <p className="mt-4 text-lg text-ink/75">{h.aboutText}</p>
          </div>
          <ul className="grid gap-3 self-center">
            {h.aboutPoints.map((p) => (
              <li key={p} className="flex items-center gap-3 rounded-2xl bg-soft px-5 py-4 font-semibold">
                <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand text-sm text-white">
                  ✓
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Reviews */}
      <section className="mx-auto max-w-6xl px-5 pb-20" aria-labelledby="rev">
        <h2 id="rev" className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          {h.reviewsTitle}
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {reviews.map((r) => (
            <figure key={r.id} className="rounded-[28px] bg-white p-7 shadow-[0_10px_30px_rgba(0,0,0,0.06)]">
              <p aria-label={`${r.rating}/5`} className="text-lg text-brand">
                {"★".repeat(r.rating)}
                <span className="text-ink/20">{"★".repeat(5 - r.rating)}</span>
              </p>
              <blockquote className="mt-3 text-ink/80">{r.text[lang]}</blockquote>
              <figcaption className="mt-4 text-sm">
                <span className="font-bold">{r.author[lang]}</span>
                <span className="text-ink/60"> · {r.role[lang]}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-5 pb-20">
        <div className="rounded-[36px] bg-brand px-8 py-14 text-center text-white sm:px-16">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-5xl">{h.ctaTitle}</h2>
          <Link
            href={href(lang, routes.stations)}
            className="mt-8 inline-block rounded-full bg-ink px-9 py-4 text-lg font-bold text-white hover:bg-white hover:text-ink"
          >
            {dict.common.findStation}
          </Link>
        </div>
      </section>
    </>
  );
}
