import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { DemoBanner } from "@/components/DemoBanner";
import { PersonaSwitcher } from "@/components/PersonaSwitcher";
import { ThemeToggle, THEME_BOOTSTRAP } from "@/components/ThemeToggle";
import { currentPersona } from "@/lib/persona-server";

export const metadata: Metadata = {
  title: {
    default: "Governance Academy (demo) - K12stack demo",
    template: "%s - K12stack demo",
  },
  description:
    "Candidate demonstration of a trustee learning platform. Not a TASB product. All data is fictional.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const NAV = [
  { href: "/", label: "Home" },
  { href: "/record", label: "Record" },
  { href: "/board", label: "Board" },
  { href: "/catalog", label: "Catalog" },
  { href: "/programs/boi", label: "Programs" },
  { href: "/rules", label: "Rules" },
  { href: "/author", label: "Authoring" },
  { href: "/director", label: "Director" },
  { href: "/connects", label: "How it connects" },
  { href: "/ownership", label: "What TASB would own" },
  { href: "/about", label: "About" },
];

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const persona = await currentPersona();
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
      </head>
      <body className="min-h-screen flex flex-col">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <DemoBanner />
        <header className="border-b border-rule bg-surface">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
            <Link href="/" className="no-underline text-ink">
              <span className="font-serif text-[1.35rem] font-semibold">Governance Academy</span>{" "}
              <span className="text-[0.85rem] text-ink-muted">(demo)</span>
            </Link>
            <nav aria-label="Main" className="order-3 w-full sm:order-none sm:w-auto">
              <ul className="flex flex-wrap gap-x-4">
                {NAV.map((n) => (
                  <li key={n.href}>
                    <Link href={n.href} className="inline-flex min-h-11 items-center">
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
              <PersonaSwitcher current={persona} />
              <ThemeToggle />
            </div>
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
          {children}
        </main>
        <footer className="border-t border-rule bg-surface">
          <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-4 py-4 text-[0.85rem] text-ink-muted">
            <span data-testid="synthetic-footer">Synthetic data</span>
            <span>
              Built on K12stack. <Link href="/about">About this demo</Link>
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
