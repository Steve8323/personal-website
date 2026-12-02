"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";

const PERSONAL_LINKS = [
  { href: "/blog", label: "Blog" },
  { href: "/readings", label: "Readings" },
];

const WORK_LINKS = [
  { href: "/work/pareto-benchmark", label: "Benchmark" },
  { href: "/contact", label: "Contact" },
];

export default function SiteHeader() {
  const pathname = usePathname() || "/";
  const isWork =
    pathname === "/work" ||
    pathname.startsWith("/work/") ||
    pathname === "/contact";

  const subLinks = isWork ? WORK_LINKS : PERSONAL_LINKS;

  const tabBase =
    "rounded-[5px] px-2.5 py-1 text-xs transition-colors";
  const tabActive =
    "bg-white font-medium text-[var(--ink)] shadow-xs dark:bg-[#162230]";
  const tabInactive =
    "text-[var(--ink3)] hover:text-[var(--ink)]";

  return (
    <header className="border-b border-[var(--line)] bg-[var(--bg)]">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-6 py-4">
        <div className="flex items-center gap-3.5">
          <Link
            href={isWork ? "/work" : "/"}
            className="font-mono text-sm font-semibold tracking-tight text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
          >
            steve hou
          </Link>

          <nav
            aria-label="Switch between Personal and Work"
            className="inline-flex items-center rounded-md border border-[var(--line)] bg-[var(--soft)] p-0.5"
          >
            <Link
              href="/"
              aria-current={!isWork ? "page" : undefined}
              className={`${tabBase} ${!isWork ? tabActive : tabInactive}`}
            >
              Personal
            </Link>
            <Link
              href="/work"
              aria-current={isWork ? "page" : undefined}
              className={`${tabBase} ${isWork ? tabActive : tabInactive}`}
            >
              Work
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <ul className="flex items-center gap-4 text-sm sm:gap-5">
            {subLinks.map((link) => {
              const active =
                pathname === link.href ||
                pathname.startsWith(`${link.href}/`);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={
                      active
                        ? "font-medium text-[var(--ink)] transition-colors"
                        : "text-[var(--ink2)] transition-colors hover:text-[var(--ink)]"
                    }
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
