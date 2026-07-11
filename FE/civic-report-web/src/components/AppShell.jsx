"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { FileText, Home, LogOut, ShieldCheck, UserRound, Users } from "lucide-react";
import Brand from "./Brand";
import { clearSession, getStoredSession, roleLabel } from "@/lib/session";

const ALL_ROLES = ["user", "admin", "super_admin"];

const navItems = [
  { href: "/home", label: "Home", roles: ALL_ROLES, Icon: Home },
  { href: "/reports", label: "Daftar Laporan", roles: ALL_ROLES, Icon: FileText },
  { href: "/admin", label: "Admin", roles: ["admin", "super_admin"], Icon: ShieldCheck },
  { href: "/admin/users", label: "Users", roles: ["super_admin"], Icon: Users },
  { href: "/profile", label: "Profile", roles: ALL_ROLES, Icon: UserRound },
];

export default function AppShell({ children, allowedRoles = ALL_ROLES }) {
  const router = useRouter();
  const pathname = usePathname();
  const allowedKey = allowedRoles.join("|");
  const [authState, setAuthState] = useState({ ready: false, session: null });

  useEffect(() => {
    let cancelled = false;

    queueMicrotask(() => {
      if (cancelled) return;

      const current = getStoredSession();
      if (!current?.token || !current?.user) {
        router.replace("/login");
        return;
      }

      if (!allowedRoles.includes(current.user.role)) {
        router.replace("/home");
        return;
      }

      setAuthState({ ready: true, session: current });
    });

    return () => {
      cancelled = true;
    };
  }, [allowedKey, allowedRoles, router]);

  const session = authState.session;
  const visibleNav = useMemo(() => {
    if (!session?.user) return [];
    return navItems.filter((item) => item.roles.includes(session.user.role));
  }, [session]);

  function handleLogout() {
    clearSession();
    router.replace("/login");
  }

  if (!authState.ready || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm font-semibold text-slate-600">
        Memuat sesi...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-72 border-r border-slate-200 bg-white px-5 py-6 lg:block">
        <Link href="/home" aria-label="Dashboard Sistem Pengaduan">
          <Brand />
        </Link>
        <div className="mt-8 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
          <p className="text-sm font-bold text-slate-950">{session.user.username}</p>
          <p className="mt-1 text-xs font-semibold text-emerald-700">{roleLabel(session.user.role)}</p>
        </div>
        <nav className="mt-8 flex flex-col gap-2">
          {visibleNav.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.Icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${
                  active ? "bg-emerald-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <button
          onClick={handleLogout}
          className="mt-8 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
        >
          <span className="inline-flex items-center justify-center gap-2">
            <LogOut className="h-4 w-4" /> Keluar
          </span>
        </button>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 px-5 py-4 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between gap-4">
            <Brand />
            <button className="rounded-xl bg-slate-950 px-4 py-3 text-sm font-bold text-white" onClick={handleLogout}>
              <span className="inline-flex items-center justify-center gap-2">
                <LogOut className="h-4 w-4" /> Keluar
              </span>
            </button>
          </div>
          <nav className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {visibleNav.map((item) => {
              const Icon = item.Icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold ${
                    pathname === item.href ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-700"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </header>
        <main className="mx-auto max-w-7xl px-5 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
