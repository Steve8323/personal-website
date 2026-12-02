"use client";

import { usePathname } from "next/navigation";
import FrontPageHero from "./FrontPageHero";

export default function PersistentHeroShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "/";
  const isHeroRoute =
    pathname === "/" ||
    pathname === "/writing" ||
    pathname === "/work" ||
    pathname === "/fund";

  if (!isHeroRoute) {
    return <>{children}</>;
  }

  const active =
    pathname === "/writing"
      ? "writing"
      : pathname === "/work"
        ? "research"
        : pathname === "/fund"
          ? "fund"
          : null;

  return (
    <div className={`site-container${active === "fund" ? " theme-fund" : ""}`}>
      <FrontPageHero active={active} />
      {children}
    </div>
  );
}
