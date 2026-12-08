import type { FaqItem, Locale } from "@/lib/types";

export default function Faq({ items, lang }: { items: FaqItem[]; lang: Locale }) {
  return (
    <div className="divide-y divide-black/10 rounded-3xl bg-white px-6 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
      {items.map((it) => (
        <details key={it.q.en} className="group py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold">
            {it.q[lang]}
            <span aria-hidden className="text-2xl leading-none text-brand transition-transform group-open:rotate-45">
              +
            </span>
          </summary>
          <p className="mt-3 text-ink/75">{it.a[lang]}</p>
        </details>
      ))}
    </div>
  );
}
