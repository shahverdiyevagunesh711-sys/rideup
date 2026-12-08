import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { registerCustomer, signInCustomer, signOutCustomer } from "../../actions";
import { getDictionary, hasLocale, href, routes } from "@/lib/i18n";
import { formatAzn } from "@/lib/pricing";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata({ params }: PageProps<"/[lang]/account">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return { title: getDictionary(lang).account.title, robots: { index: false, follow: false } };
}

const input = "w-full rounded-xl border border-ink/15 bg-white px-4 py-3";
const primary = "w-full rounded-full bg-brand px-6 py-3 font-bold text-white hover:bg-brand-dark";

type Named = { name: string } | null;
type VType = { name_az: string; name_en: string } | null;
const one = <T,>(v: T | T[] | null): T | null => (Array.isArray(v) ? (v[0] ?? null) : v);

export default async function AccountPage({ params, searchParams }: PageProps<"/[lang]/account">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const a = getDictionary(lang).account;
  const sp = await searchParams;
  const e = typeof sp.e === "string" ? sp.e : "";
  const m = typeof sp.m === "string" ? sp.m : "";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const errText: Record<string, string> = { invalid: a.invalid, limit: a.limit, failed: a.failed, wrong: a.wrong };
  const msgText: Record<string, string> = { check: a.checkEmail, confirmed: a.confirmed, reserved: a.reserveOk };
  const banner = errText[e]
    ? { text: errText[e], bad: true }
    : msgText[m]
      ? { text: msgText[m], bad: false }
      : null;

  const Banner = banner ? (
    <p
      role={banner.bad ? "alert" : "status"}
      className={`mb-6 rounded-xl px-4 py-3 text-sm font-medium ${banner.bad ? "bg-red-50 text-red-700" : "bg-green-50 text-green-800"}`}
    >
      {banner.text}
    </p>
  ) : null;

  if (!user) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-14">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{a.title}</h1>
        <p className="mt-3 text-lg text-ink/70">{a.subtitle}</p>
        <div className="mt-8">{Banner}</div>
        <div className="grid gap-8 md:grid-cols-2">
          <form action={signInCustomer} className="space-y-4 rounded-[28px] bg-white p-7 shadow-[0_10px_30px_rgba(0,0,0,0.06)]">
            <input type="hidden" name="lang" value={lang} />
            <h2 className="text-xl font-extrabold">{a.signIn}</h2>
            <label className="block text-sm">
              <span className="mb-1 block font-medium">{a.email}</span>
              <input name="email" type="email" required autoComplete="username" className={input} />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium">{a.password}</span>
              <input name="password" type="password" required autoComplete="current-password" className={input} />
            </label>
            <button className={primary}>{a.submitSignIn}</button>
          </form>
          <form action={registerCustomer} className="space-y-4 rounded-[28px] bg-white p-7 shadow-[0_10px_30px_rgba(0,0,0,0.06)]">
            <input type="hidden" name="lang" value={lang} />
            <h2 className="text-xl font-extrabold">{a.register}</h2>
            <label className="block text-sm">
              <span className="mb-1 block font-medium">{a.fullName}</span>
              <input name="fullName" required minLength={3} maxLength={100} autoComplete="name" className={input} />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium">{a.email}</span>
              <input name="email" type="email" required autoComplete="email" className={input} />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium">{a.phone}</span>
              <input name="phone" type="tel" required autoComplete="tel" placeholder="+994 XX XXX XX XX" className={input} />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium">{a.password}</span>
              <input name="password" type="password" required minLength={10} maxLength={72} autoComplete="new-password" className={input} />
            </label>
            <button className={primary}>{a.submitRegister}</button>
          </form>
        </div>
      </div>
    );
  }

  const [{ data: profile }, { data: rows }] = await Promise.all([
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
    supabase
      .from("reservations")
      .select("id,vehicle_type,start_at,duration_minutes,total_price,status,stations(name),vehicle_types(name_az,name_en)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-5 py-14">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-extrabold tracking-tight">
          {a.hello}
          {profile?.full_name ? `, ${profile.full_name}` : ""}
        </h1>
        <form action={signOutCustomer}>
          <input type="hidden" name="lang" value={lang} />
          <button className="rounded-full border border-ink/20 px-5 py-2 text-sm font-bold hover:border-ink">{a.signOut}</button>
        </form>
      </div>
      <div className="mt-8">{Banner}</div>
      <h2 className="text-2xl font-extrabold">{a.myReservations}</h2>
      {(rows ?? []).length === 0 ? (
        <div className="mt-4 rounded-2xl bg-white p-6">
          <p className="text-ink/70">{a.none}</p>
          <Link href={href(lang, routes.reservation)} className="mt-4 inline-block rounded-full bg-brand px-6 py-3 font-bold text-white hover:bg-brand-dark">
            {a.reserveNow}
          </Link>
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {(rows ?? []).map((r) => {
            const station = one<Named>(r.stations as Named | Named[]);
            const vt = one<VType>(r.vehicle_types as VType | VType[]);
            return (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-5 shadow-sm">
                <div>
                  <p className="font-extrabold">
                    {lang === "az" ? vt?.name_az : vt?.name_en} · {station?.name}
                  </p>
                  <p className="text-sm text-ink/60">
                    {new Date(r.start_at).toLocaleString(lang === "az" ? "az-AZ" : "en-GB", {
                      timeZone: "Asia/Baku",
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                    {" · "}
                    {r.duration_minutes} min
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-extrabold text-brand">{r.total_price != null ? formatAzn(Number(r.total_price)) : ""}</p>
                  <p className="text-sm font-medium">{a.status[r.status as keyof typeof a.status] ?? r.status}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
