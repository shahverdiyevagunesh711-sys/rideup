"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { Dict } from "@/lib/i18n";
import { href, routes } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import Logo from "./Logo";

export default function Header({ lang, dict }: { lang: Locale; dict: Dict["nav"] }) {
  const pathname = usePathname() ?? `/${lang}`;
  const [open, setOpen] = useState(false);

  const items = [
    { key: "home", label: dict.home, path: routes.home },
    { key: "vehicles", label: dict.vehicles, path: routes.vehicles },
    { key: "stations", label: dict.stations, path: routes.stations },
    { key: "reservation", label: dict.reservation, path: routes.reservation },
    { key: "contact", label: dict.contact, path: routes.contact },
  ];

  const isActive = (path: string) => {
    const full = href(lang, path);
    return path === "" ? pathname === full : pathname.startsWith(full);
  };

  const other: Locale = lang === "az" ? "en" : "az";
  const rest = pathname.replace(/^\/(az|en)/, "");
  const switchHref = `/${other}${rest}`;

  return (
    <header className="sticky top-0 z-[1000] border-b border-black/5 bg-cream/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <Logo lang={lang} />

        <nav aria-label="Main" className="hidden items-center gap-6 text-[15px] font-medium lg:flex">
          {items.map((it) => (
            <Link
              key={it.key}
              href={href(lang, it.path)}
              aria-current={isActive(it.path) ? "page" : undefined}
              className={`border-b-2 py-1 transition-colors hover:text-brand ${
                isActive(it.path) ? "border-brand text-ink" : "border-transparent text-ink/70"
              }`}
            >
              {it.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href={switchHref}
            hrefLang={other}
            aria-label={`${dict.language}: ${other.toUpperCase()}`}
            className="rounded-full border border-ink/15 px-3 py-1.5 text-sm font-semibold hover:border-ink"
          >
            <span className={lang === "az" ? "text-brand" : "text-ink/50"}>AZ</span>
            <span className="px-1 text-ink/30">|</span>
            <span className={lang === "en" ? "text-brand" : "text-ink/50"}>EN</span>
          </Link>
          <Link
            href={href(lang, routes.account)}
            className="hidden rounded-full bg-brand px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-brand-dark sm:inline-block"
          >
            {dict.login}
          </Link>
          <button
            type="button"
            className="rounded-full border border-ink/15 px-3 py-2 text-sm font-semibold lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? dict.close : dict.menu}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Mobile" className="border-t border-black/5 bg-cream px-5 pb-4 lg:hidden">
          <ul className="flex flex-col">
            {items.map((it) => (
              <li key={it.key}>
                <Link
                  href={href(lang, it.path)}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(it.path) ? "page" : undefined}
                  className={`block border-b border-black/5 py-3 font-medium ${
                    isActive(it.path) ? "text-brand" : ""
                  }`}
                >
                  {it.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={href(lang, routes.account)}
                onClick={() => setOpen(false)}
                className="mt-3 block rounded-full bg-brand px-5 py-3 text-center font-bold text-white"
              >
                {dict.login}
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
