import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ContactForm from "@/components/ContactForm";
import { getContact } from "@/lib/data";
import { getDictionary, hasLocale } from "@/lib/i18n";

// Data comes from the database; refresh the cached page at most once a minute.
export const revalidate = 60;

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const d = getDictionary(lang).contact;
  return { title: d.title, description: d.subtitle };
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const c = getDictionary(lang).contact;

  const info = await getContact();
  const rows = [
    info.phone && { label: c.phone, value: info.phone },
    info.email && { label: c.email, value: info.email },
    { label: c.hours, value: c.hoursValue },
    { label: c.address, value: c.addressValue },
  ].filter((r): r is { label: string; value: string } => Boolean(r));
  const waDigits = info.whatsapp.replace(/\D/g, "");

  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{c.title}</h1>
      <p className="mt-3 text-lg text-ink/70">{c.subtitle}</p>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <div className="space-y-4">
          <dl className="space-y-3">
            {rows.map((r) => (
              <div key={r.label} className="rounded-2xl bg-white px-6 py-4 shadow-[0_6px_20px_rgba(0,0,0,0.05)]">
                <dt className="text-xs font-bold uppercase text-brand">{r.label}</dt>
                <dd className="mt-1 text-lg font-semibold">{r.value}</dd>
              </div>
            ))}
          </dl>
          {/* WhatsApp button lives only on the Contact page */}
          {waDigits && (
            <a
              href={`https://wa.me/${waDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block rounded-full bg-ink px-7 py-3 font-bold text-white hover:bg-brand"
            >
              {c.whatsapp}
            </a>
          )}
        </div>
        <div className="rounded-[28px] bg-white p-7 shadow-[0_10px_30px_rgba(0,0,0,0.06)]">
          <h2 className="mb-4 text-xl font-extrabold">{c.formTitle}</h2>
          <ContactForm dict={c} failed={getDictionary(lang).account.messageFailed} />
        </div>
      </div>
    </div>
  );
}
