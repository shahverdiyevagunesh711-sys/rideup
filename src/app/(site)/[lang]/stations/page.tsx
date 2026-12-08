import type { Metadata } from "next";
import { notFound } from "next/navigation";
import StationsExplorer from "@/components/StationsExplorer";
import { getStations } from "@/lib/data";
import { getDictionary, hasLocale } from "@/lib/i18n";

// Data comes from the database; refresh the cached page at most once a minute.
export const revalidate = 60;

export async function generateMetadata({ params }: PageProps<"/[lang]/stations">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const d = getDictionary(lang).stationsPage;
  return { title: d.title, description: d.subtitle };
}

export default async function StationsPage({ params }: PageProps<"/[lang]/stations">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const stations = await getStations();

  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{dict.stationsPage.title}</h1>
      <p className="mt-3 text-lg text-ink/70">{dict.stationsPage.subtitle}</p>
      <div className="mt-8">
        <StationsExplorer stations={stations} lang={lang} dict={dict.stationsPage} common={dict.common} />
        <p className="mt-4 text-xs text-ink/50">{dict.common.sampleNote}</p>
      </div>
    </div>
  );
}
