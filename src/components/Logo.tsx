import Link from "next/link";
import type { Locale } from "@/lib/types";

export default function Logo({ lang, light = false }: { lang: Locale; light?: boolean }) {
  return (
    <Link
      href={`/${lang}`}
      aria-label="RideUp"
      className={`text-2xl font-extrabold tracking-tight ${light ? "text-white" : "text-ink"}`}
    >
      Ride<span className="text-brand">Up</span>
    </Link>
  );
}
