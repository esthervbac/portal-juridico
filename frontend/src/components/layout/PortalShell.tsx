"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Scale,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  Users,
  FolderOpen,
} from "lucide-react";
import { clearSession, getStoredUser } from "@/services/api";
import { UserProfile } from "@/types/portal";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

export function PortalShell({
  role,
  children,
}: {
  role: "ADMIN" | "CLIENT";
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user] = useState<UserProfile | null>(() => getStoredUser());
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const stored = getStoredUser();
    if (!stored) {
      router.replace("/login");
      return;
    }
    if (stored.role !== role) {
      router.replace(
        stored.role === "ADMIN"
          ? "/escritorio/dashboard"
          : "/cliente/processos",
      );
      return;
    }
  }, [role, router]);

  const navItems: NavItem[] =
    role === "ADMIN"
      ? [
          {
            label: "Dashboard",
            href: "/escritorio/dashboard",
            icon: <LayoutDashboard className="w-5 h-5" />,
          },
          {
            label: "Clientes",
            href: "/escritorio/clientes",
            icon: <Users className="w-5 h-5" />,
          },
          {
            label: "Processos",
            href: "/escritorio/processos",
            icon: <FolderOpen className="w-5 h-5" />,
          },
        ]
      : [
          {
            label: "Meus Processos",
            href: "/cliente/processos",
            icon: <FolderOpen className="w-5 h-5" />,
          },
        ];

  function handleLogout() {
    clearSession();
    router.push("/login");
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Header Mobile / Tablet */}
      <header className="lg:hidden bg-slate-900 text-white px-4 h-16 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-2.5">
          <Scale className="w-6 h-6 text-amber-400" />
          <span className="font-semibold tracking-tight">
            Valentim Advocacia
          </span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg hover:bg-slate-800 cursor-pointer"
          aria-label="Abrir menu"
        >
          {mobileOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <Menu className="w-6 h-6" />
          )}
        </button>
      </header>

      {/* Overlay Mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar (Desktop fixa + Drawer Mobile) */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-slate-900 text-slate-100 flex flex-col transition-transform duration-200 ease-in-out ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="h-16 px-6 hidden lg:flex items-center gap-3 border-b border-slate-800">
          <Scale className="w-6 h-6 text-amber-400" />
          <div>
            <p className="font-semibold text-sm leading-tight">
              Valentim Advocacia
            </p>
            <p className="text-xs text-slate-400">
              {role === "ADMIN" ? "Painel do Escritório" : "Portal do Cliente"}
            </p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-6 space-y-1">
          {navItems.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-amber-500/15 text-amber-400"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          {user && (
            <div className="mb-3 px-2">
              <p className="text-sm font-medium text-white truncate">
                {user.name}
              </p>
              <p className="text-xs text-slate-400 truncate">{user.email}</p>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-sm text-slate-300 hover:bg-red-500/10 hover:text-red-400 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sair do portal
          </button>
        </div>
      </aside>

      {/* Conteúdo Principal */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
        {children}
      </main>
    </div>
  );
}
