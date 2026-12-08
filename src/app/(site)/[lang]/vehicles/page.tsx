import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Faq from "@/components/Faq";
import PriceCalculator from "@/components/PriceCalculator";
import VehicleBrowser from "@/components/VehicleBrowser";
import { getFaq, getPrices, getVehicles } from "@/lib/data";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { formatAzn } from "@/lib/pricing";

// Data comes from the database; refresh the cached page at most once a minute.
export const revalidate = 60;

export async function generateMetadata({ params }: PageProps<"/[lang]/vehicles">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const d = getDictionary(lang).vehiclesPage;
  return { title: d.title, description: d.subtitle };
}

export default async function VehiclesPage({ params }: PageProps<"/[lang]/vehicles">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const d = dict.vehiclesPage;
  const [vehicles, prices, faq] = await Promise.all([getVehicles(), getPrices(), getFaq()]);

  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{d.title}</h1>
      <p className="mt-3 text-lg text-ink/70">{d.subtitle}</p>

      <div className="mt-10">
        <VehicleBrowser vehicles={vehicles} prices={prices} lang={lang} common={dict.common} filterLabel={d.filterLabel} />
        <p className="mt-4 text-xs text-ink/50">{dict.common.sampleNote}</p>
      </div>

      <div className="mt-14">
        <PriceCalculator vehicles={vehicles} prices={prices} lang={lang} dict={d} />
      </div>

      <section className="mt-14 grid gap-8 md:grid-cols-2" aria-labelledby="tariffs">
        <div>
          <h2 id="tariffs" className="mb-4 text-2xl font-extrabold">
            {d.priceTable}
          </h2>
          <div className="overflow-x-auto rounded-3xl bg-white shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-black/10 text-ink/60">
                <tr>
                  <th scope="col" className="px-5 py-4">{d.colVehicle}</th>
                  <th scope="col" className="px-3 py-4">{d.colMin}</th>
                  <th scope="col" className="px-3 py-4">{d.colHour}</th>
                  <th scope="col" className="px-3 py-4">{d.colDay}</th>
                </tr>
              </thead>
              <tbody>
                {prices.map((p) => (
                  <tr key={p.vehicle} className="border-b border-black/5 last:border-0">
                    <th scope="row" className="px-5 py-4 font-bold">
                      {vehicles.find((v) => v.id === p.vehicle)?.name[lang]}
                    </th>
                    <td className="px-3 py-4">{formatAzn(p.perMinute)}</td>
                    <td className="px-3 py-4">{formatAzn(p.perHour)}</td>
                    <td className="px-3 py-4">{formatAzn(p.perDay)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <h2 className="mb-4 text-2xl font-extrabold">{d.rules}</h2>
          <ul className="space-y-3">
            {d.rulesList.map((r) => (
              <li key={r} className="flex items-center gap-3 rounded-2xl bg-soft px-5 py-4 font-semibold">
                <span aria-hidden className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand text-xs text-white">✓</span>
                {r}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mt-14" aria-labelledby="faq">
        <h2 id="faq" className="mb-6 text-2xl font-extrabold">
          {d.faqTitle}
        </h2>
        <Faq items={faq} lang={lang} />
      </section>
    </div>
  );
}
