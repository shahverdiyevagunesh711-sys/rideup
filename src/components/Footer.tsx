import Link from "next/link";
import type { Dict } from "@/lib/i18n";
import { href, routes } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import Logo from "./Logo";

export default function Footer({ lang, dict }: { lang: Locale; dict: Dict }) {
  const links = [
    { label: dict.nav.home, path: routes.home },
    { label: dict.nav.vehicles, path: routes.vehicles },
    { label: dict.nav.stations, path: routes.stations },
    { label: dict.nav.reservation, path: routes.reservation },
    { label: dict.nav.contact, path: routes.contact },
  ];
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-3">
        <div>
          <Logo lang={lang} light />
          <p className="mt-3 max-w-xs text-sm text-white/70">{dict.footer.tagline}</p>
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wide text-sun">{dict.footer.pages}</h2>
          <ul className="mt-3 space-y-2 text-sm text-white/80">
            {links.map((l) => (
              <li key={l.path}>
                <Link className="hover:text-white" href={href(lang, l.path)}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wide text-sun">{dict.footer.contact}</h2>
          <ul className="mt-3 space-y-2 text-sm text-white/80">
            <li>{dict.contact.hoursValue}</li>
            <li>{dict.contact.addressValue}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-5 py-5 text-center text-xs text-white/60">
        © 2026 RideUp. {dict.footer.rights} · {dict.footer.photoCredit}
      </div>
    </footer>
  );
}
