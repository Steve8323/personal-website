"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export type TocItem = {
  id: string;
  label: string;
};

type LightboxState = {
  src: string;
  alt: string;
  caption: string;
} | null;

export default function WorkArticleShell({
  toc,
  trackLabel,
  backHref = "/work",
  backLabel = "← Research",
  theme = "default",
  children,
}: {
  toc?: TocItem[];
  trackLabel?: string;
  backHref?: string;
  backLabel?: string;
  theme?: "default" | "fund";
  children: React.ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [lightbox, setLightbox] = useState<LightboxState>(null);
  const [activeToc, setActiveToc] = useState<string>(toc?.[0]?.id ?? "");

  // Interactive sidenotes (desktop: right margin; mobile: tap-to-toggle inline)
  // + click-to-zoom lightbox for every figure image.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const cleanups: Array<() => void> = [];

    const sups = Array.from(root.querySelectorAll("sup:not(.m)"));
    for (const s of sups) {
      const n = (s.textContent || "").trim();
      if (!n) continue;
      const aside = root.querySelector(`aside[data-n="${CSS.escape(n)}"]`);
      if (!aside) continue;

      s.setAttribute("role", "button");
      s.setAttribute("aria-expanded", "false");
      (s as HTMLElement).tabIndex = 0;

      const parentBlock = s.closest("p, li");
      const toggle = () => {
        if (window.matchMedia("(min-width: 1120px)").matches) return;
        if (parentBlock && aside.previousElementSibling !== parentBlock) {
          parentBlock.after(aside);
        }
        const open = aside.classList.toggle("open");
        s.setAttribute("aria-expanded", open ? "true" : "false");
      };

      const onKeyDown = (e: Event) => {
        const ke = e as KeyboardEvent;
        if (ke.key === "Enter" || ke.key === " ") {
          ke.preventDefault();
          toggle();
        }
      };

      s.addEventListener("click", toggle);
      s.addEventListener("keydown", onKeyDown);
      cleanups.push(() => {
        s.removeEventListener("click", toggle);
        s.removeEventListener("keydown", onKeyDown);
      });
    }

    const imgs = Array.from(
      root.querySelectorAll<HTMLImageElement>("figure img"),
    );
    for (const el of imgs) {
      const onClick = () => {
        const fig = el.closest("figure");
        const fc = fig ? fig.querySelector("figcaption") : null;
        setLightbox({
          src: el.currentSrc || el.src,
          alt: el.alt || "",
          caption: fc?.textContent || "",
        });
      };
      el.addEventListener("click", onClick);
      cleanups.push(() => el.removeEventListener("click", onClick));
    }

    return () => {
      for (const fn of cleanups) fn();
    };
  }, []);

  // Lock scroll and close lightbox on Escape
  useEffect(() => {
    if (!lightbox) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightbox]);

  // Sticky TOC scroll-spy
  useEffect(() => {
    if (!toc || toc.length === 0) return;
    const update = () => {
      const items = toc
        .map((t) => ({ id: t.id, el: document.getElementById(t.id) }))
        .filter((x): x is { id: string; el: HTMLElement } => x.el !== null);
      if (items.length === 0) return;

      let current = items[0].id;
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40
      ) {
        current = items[items.length - 1].id;
      } else {
        for (const item of items) {
          if (item.el.getBoundingClientRect().top <= 160) {
            current = item.id;
          }
        }
      }
      setActiveToc(current);
    };

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [toc]);

  const hasToc = Boolean(toc && toc.length > 0);

  return (
    <div
      ref={rootRef}
      className={`work-article-page ${hasToc ? "has-toc" : ""} ${theme === "fund" ? "theme-fund" : ""}`}
    >
      <div className="work-article-topbar">
        <Link href={backHref} prefetch={true} className="work-back-link">
          {backLabel}
        </Link>
        {trackLabel && (
          <span className="work-track-badge">
            <span>{trackLabel}</span>
          </span>
        )}
      </div>

      {hasToc && toc ? (
        <div className="toc-grid">
          <nav className="toc" aria-label="Sections">
            {toc.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={activeToc === item.id ? "active" : undefined}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <article className="work-article">{children}</article>
        </div>
      ) : (
        <article className="work-article">{children}</article>
      )}

      {lightbox && (
        <div
          className="work-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed figure"
          onClick={() => setLightbox(null)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={lightbox.src} alt={lightbox.alt} />
          {lightbox.caption && (
            <div className="lb-cap">{lightbox.caption}</div>
          )}
          <span className="lb-hint">Click anywhere or press Esc to close</span>
        </div>
      )}
    </div>
  );
}
