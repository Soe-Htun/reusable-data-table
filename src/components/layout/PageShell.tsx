"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type ReactNode } from "react";
import { Dumbbell } from "lucide-react";

// Minimal SaaS-style page chrome shared by both routes.
export function PageShell({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [pendingHref, setPendingHref] = useState<"/" | "/demo" | null>(null);

  const isActive = (href: "/" | "/demo") => pathname === href || pendingHref === href;
  const linkClass = (href: "/" | "/demo") =>
    [
      "rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-200",
      "focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-soft focus-visible:ring-offset-2",
      isActive(href)
        ? "bg-brand text-white shadow-sm"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
      isPending ? "pointer-events-none" : "",
    ].join(" ");

  const navigate = (href: "/" | "/demo") => {
    setPendingHref(href);
    startTransition(() => {
      router.push(href);
    });
  };

  useEffect(() => {
    if (pendingHref && pathname === pendingHref) {
      setPendingHref(null);
    }
  }, [pathname, pendingHref]);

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
            <button type="button" onClick={() => navigate("/")} className={linkClass("/")}>
              Timetable
            </button>
            <button type="button" onClick={() => navigate("/demo")} className={linkClass("/demo")}>
              Component demo
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
