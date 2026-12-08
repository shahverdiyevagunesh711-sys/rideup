import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ReservationForm from "@/components/ReservationForm";
import { getPrices, getStations, getVehicles } from "@/lib/data";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata({ params }: PageProps<"/[lang]/reservation">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const d = getDictionary(lang).reservation;
  return { title: d.title, description: d.subtitle };
}

export default async function ReservationPage({ params }: PageProps<"/[lang]/reservation">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const [vehicles, prices, stations] = await Promise.all([getVehicles(), getPrices(), getStations()]);

  const supabase = await createClient();
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();
  let user: { name: string; email: string } | null = null;
  if (authUser) {
    const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", authUser.id).maybeSingle();
    user = { name: profile?.full_name ?? "", email: authUser.email ?? "" };
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{dict.reservation.title}</h1>
      <p className="mt-3 text-lg text-ink/70">{dict.reservation.subtitle}</p>
      <div className="mt-10">
        <Suspense fallback={null}>
          <ReservationForm vehicles={vehicles} prices={prices} stations={stations} lang={lang} dict={dict.reservation} account={dict.account} user={user} />
        </Suspense>
      </div>
    </div>
  );
}
