"use client";

import { copy } from "@fire-service-law/laws";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: copy.nav.home },
  { href: "/answer", label: copy.nav.answer },
  { href: "/laws", label: copy.nav.laws },
] as const;

function isActive(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="border-b border-red-950/20 bg-red-900 text-white">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-lg font-semibold tracking-tight">{copy.appName}</p>
        <nav aria-label="画面" className="flex flex-wrap gap-2">
          {links.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                  active
                    ? "bg-white text-red-900"
                    : "bg-white/15 text-white hover:bg-white/25"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
