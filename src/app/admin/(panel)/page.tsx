import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";

export default async function Dashboard() {
  const { supabase } = await requireAdmin();
  type CountQuery = ReturnType<ReturnType<typeof supabase.from>["select"]>;
  const count = async (table: string, filter?: (q: CountQuery) => CountQuery) => {
    let q: CountQuery = supabase.from(table).select("*", { count: "exact", head: true });
    if (filter) q = filter(q);
    const { count: c } = await q;
    return c ?? 0;
  };
  const [pending, unread, stations, active] = await Promise.all([
    count("reservations", (q) => q.eq("status", "pending")),
    count("inquiries", (q) => q.eq("is_read", false)),
    count("stations"),
    count("stations", (q) => q.eq("is_active", true)),
  ]);

  const cards = [
    { label: "Gözləyən rezervasiyalar", value: pending, href: "/admin/reservations?status=pending" },
    { label: "Oxunmamış mesajlar", value: unread, href: "/admin/inquiries" },
    { label: "Dayanacaqlar (aktiv/cəmi)", value: `${active}/${stations}`, href: "/admin/stations" },
  ];
  return (
    <div>
      <h1 className="text-2xl font-extrabold">Ümumi baxış</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="rounded-2xl bg-white p-6 shadow-sm hover:shadow-md">
            <p className="text-sm text-ink/60">{c.label}</p>
            <p className="mt-2 text-4xl font-extrabold text-brand">{c.value}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
