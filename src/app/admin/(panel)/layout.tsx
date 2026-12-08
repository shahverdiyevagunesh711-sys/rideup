import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { logout } from "../actions";

const nav = [
  { href: "/admin", label: "Ümumi" },
  { href: "/admin/reservations", label: "Rezervasiyalar" },
  { href: "/admin/stations", label: "Dayanacaqlar" },
  { href: "/admin/vehicles", label: "Nəqliyyat və qiymət" },
  { href: "/admin/inquiries", label: "Mesajlar" },
  { href: "/admin/content", label: "FAQ və əlaqə" },
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin();
  return (
    <div className="min-h-screen md:grid md:grid-cols-[230px_1fr]">
      <aside className="bg-ink text-white md:min-h-screen">
        <div className="flex items-center justify-between px-5 py-4 md:block">
          <p className="text-xl font-extrabold">
            Ride<span className="text-brand">Up</span> <span className="text-xs font-medium text-white/50">panel</span>
          </p>
          <form action={logout} className="md:mt-1">
            <button className="text-xs text-white/60 underline hover:text-white">Çıxış</button>
          </form>
        </div>
        <nav aria-label="Panel" className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:px-3">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white">
              {n.label}
            </Link>
          ))}
        </nav>
        <p className="hidden truncate px-5 pb-4 text-xs text-white/40 md:block">{user.email}</p>
      </aside>
      <main className="min-w-0 px-4 py-6 md:px-8 md:py-8">{children}</main>
    </div>
  );
}
