import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import SiteHeader from "@/components/SiteHeader";
import PersistentHeroShell from "@/components/PersistentHeroShell";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://stevehou.com"),
  title: "Steve Hou",
  description:
    "Personal site of Steve Hou — writing, reading recommendations, and independent research.",
  referrer: "same-origin",
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAFAF9" },
    { media: "(prefers-color-scheme: dark)", color: "#060A10" },
  ],
};

// Runs before first paint to apply saved or system light/dark preference cleanly.
const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');var d=t==='dark'||(t!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;r.classList.toggle('dark',d);r.classList.toggle('light',!d);}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--bg)] text-[var(--ink)]">
        <SiteHeader />
        <main className="w-full flex-1">
          <PersistentHeroShell>{children}</PersistentHeroShell>
        </main>
        <footer className="border-t border-[var(--line)] py-8">
          <div className="mx-auto flex max-w-3xl flex-col items-start gap-2 px-6 text-xs text-[var(--ink3)] sm:flex-row sm:items-center sm:justify-between">
            <span>
              <Link
                href="/admin/login"
                aria-label="Admin"
                className="cursor-default text-inherit no-underline hover:text-inherit"
              >
                ©
              </Link>{" "}
              {new Date().getFullYear()} Steve Hou
            </span>
            <Link
              href="/contact"
              className="transition-colors hover:text-[var(--accent)]"
            >
              Contact
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
