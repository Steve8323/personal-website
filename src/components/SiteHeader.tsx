"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";

const WRITING_LINKS = [
  {
    href: "/blog",
    label: "Blog",
    match: (p: string) => p === "/blog" || p.startsWith("/blog/"),
  },
  {
    href: "/readings",
    label: "Readings",
    match: (p: string) => p === "/readings" || p.startsWith("/readings/"),
  },
  { href: "/contact", label: "Contact", match: (p: string) => p === "/contact" },
];

const RESEARCH_LINKS = [
  {
    href: "/work",
    label: "Research",
    match: (p: string) =>
      p === "/work" ||
      p === "/work/nanogpt-speedrun" ||
      p === "/work/fastest-inference" ||
      p === "/work/pareto-benchmark",
  },
  {
    href: "/fund",
    label: "Fund",
    match: (p: string) =>
      p === "/fund" ||
      p.startsWith("/fund/") ||
      p === "/work/blue-mountain-fund" ||
      p === "/work/vs-medallion-and-aschenbrenner",
  },
  { href: "/contact", label: "Contact", match: (p: string) => p === "/contact" },
];

const CONTACT_LINKS = [
  { href: "/writing", label: "Writing", match: () => false },
  { href: "/work", label: "Research", match: () => false },
  { href: "/fund", label: "Fund", match: () => false },
  { href: "/contact", label: "Contact", match: (p: string) => p === "/contact" },
];

export default function SiteHeader() {
  const pathname = usePathname() || "/";
  const isLanding = pathname === "/";
  const isFund =
    pathname === "/fund" ||
    pathname.startsWith("/fund/") ||
    pathname === "/work/blue-mountain-fund" ||
    pathname === "/work/vs-medallion-and-aschenbrenner";
  const isResearch =
    !isFund && (pathname === "/work" || pathname.startsWith("/work/"));
  const isWorkSection = isResearch || isFund;
  const isContact = pathname === "/contact";
  const navGroup = isWorkSection
    ? "work"
    : isContact
      ? "contact"
      : "writing";
  const links = isWorkSection
    ? RESEARCH_LINKS
    : isContact
      ? CONTACT_LINKS
      : WRITING_LINKS;
  const brandSuffix = isFund
    ? "· fund"
    : isResearch
      ? "· research"
      : "";

  useEffect(() => {
    document.documentElement.classList.toggle("theme-fund", isFund);
    return () => {
      document.documentElement.classList.remove("theme-fund");
    };
  }, [isFund]);

  return (
    <header className={`relative h-16 bg-[var(--bg)]${isFund ? " theme-fund" : ""}`}>
      <div className="mx-auto flex h-full max-w-3xl items-center justify-between gap-4 px-6">
        <Link
          href="/"
          prefetch={true}
          tabIndex={isLanding ? -1 : undefined}
          aria-hidden={isLanding || undefined}
          className={`inline-flex items-center font-mono text-sm font-semibold tracking-tight text-[var(--ink)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-[var(--accent)] ${
            isLanding
              ? "pointer-events-none translate-x-3 opacity-0"
              : "translate-x-0 opacity-100"
          }`}
        >
          <span>steve hou</span>
          <span
            aria-hidden={!brandSuffix || undefined}
            className={`overflow-hidden whitespace-nowrap font-normal transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isFund ? "text-[var(--accent)]" : "text-[var(--ink3)]"
            } ${
              brandSuffix
                ? "ml-1.5 max-w-[10rem] opacity-100"
                : "ml-0 max-w-0 opacity-0"
            }`}
          >
            {brandSuffix}
          </span>
        </Link>

        <div className="flex items-center gap-4">
          <nav
            aria-label={
              isFund
                ? "Fund navigation"
                : isResearch
                  ? "Research navigation"
                  : "Writing navigation"
            }
            aria-hidden={isLanding || undefined}
            className={`transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isLanding
                ? "pointer-events-none -translate-x-3 opacity-0"
                : "translate-x-0 opacity-100"
            }`}
          >
            <ul
              key={navGroup}
              className="nav-fade flex items-center gap-4 text-sm sm:gap-5"
            >
              {links.map((link) => {
                const active = link.match(pathname);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      prefetch={true}
                      data-label={link.label}
                      tabIndex={isLanding ? -1 : undefined}
                      aria-current={active ? "page" : undefined}
                      className={`nav-item transition-colors duration-200 ${
                        active
                          ? "font-semibold text-[var(--ink)]"
                          : "text-[var(--ink3)] hover:text-[var(--ink)]"
                      }`}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <ThemeToggle />
        </div>
      </div>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 h-px origin-center bg-[var(--line)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isLanding ? "scale-x-0 opacity-0" : "scale-x-100 opacity-100"
        }`}
      />
    </header>
  );
}
