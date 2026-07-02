import Link from "next/link";
import type { ReactNode } from "react";
import { Dumbbell } from "lucide-react";

// Minimal SaaS-style page chrome shared by both routes.
export function PageShell({
  active,
  children,
}: {
  active: "timetable" | "demo";
  children: ReactNode;
}) {
  const linkClass = (key: string) =>
    `rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
      active === key
        ? "bg-brand text-white"
        : "text-slate-600 hover:bg-slate-100"
    }`;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white">
              <Dumbbell className="h-4 w-4" aria-hidden />
            </span>
            <span className="font-semibold text-slate-800">Studio Admin</span>
          </div>
          <nav className="flex items-center gap-1">
            <Link href="/" className={linkClass("timetable")}>
              Timetable
            </Link>
            <Link href="/demo" className={linkClass("demo")}>
              Component demo
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
