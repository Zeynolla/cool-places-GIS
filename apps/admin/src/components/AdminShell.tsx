import Link from "next/link";
import {
  LayoutDashboard,
  MapPin,
  PlusCircle,
  ExternalLink,
  ShieldCheck,
  LogOut,
  CalendarPlus,
} from "lucide-react";
import { adminSignOutAction } from "@/app/actions/admin-actions";

interface AdminShellProps {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
  children: React.ReactNode;
}

export function AdminShell({ user, children }: AdminShellProps) {
  const publicWebUrl =
    process.env.NEXT_PUBLIC_WEB_URL || "http://localhost:3000";

  return (
    <div className="min-h-screen flex flex-col bg-slate-100">
      <header className="sticky top-0 z-30 bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 font-black text-sm flex items-center justify-center shadow-xs">
                CP
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-sm tracking-tight">
                    CoolPlaces<span className="text-amber-400">Admin</span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                    <ShieldCheck className="w-3 h-3" />
                    Owner Only
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Управление картой, местами и ивентами Алматы
                </p>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1 text-xs font-semibold">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-slate-200 hover:bg-slate-800 hover:text-white transition"
              >
                <LayoutDashboard className="w-4 h-4 text-slate-400" />
                Дашборд
              </Link>
              <Link
                href="/places"
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-slate-200 hover:bg-slate-800 hover:text-white transition"
              >
                <MapPin className="w-4 h-4 text-slate-400" />
                Все места и ивенты
              </Link>
              <Link
                href="/places/new"
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-amber-300 hover:bg-slate-800 transition"
              >
                <PlusCircle className="w-4 h-4" />
                Добавить место
              </Link>
              <Link
                href="/places/new?type=EVENT"
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-rose-300 hover:bg-slate-800 transition"
              >
                <CalendarPlus className="w-4 h-4" />
                Добавить ивент
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={publicWebUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-slate-800 border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition"
            >
              Открыть сайт гида
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <div className="flex items-center gap-2 rounded-full bg-slate-800 pl-2 pr-3 py-1 border border-slate-700">
              {user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.image}
                  alt={user.name || "Admin"}
                  className="w-6 h-6 rounded-full object-cover"
                />
              ) : (
                <div className="w-6 h-6 rounded-full bg-amber-400 text-slate-950 text-xs font-black flex items-center justify-center">
                  A
                </div>
              )}
              <span className="hidden sm:inline text-xs font-medium text-slate-200 max-w-[160px] truncate">
                {user.email}
              </span>
              <form action={adminSignOutAction}>
                <button
                  type="submit"
                  className="text-slate-400 hover:text-rose-400 transition p-0.5"
                  title="Выйти из админ-панели"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Mobile sub-nav */}
        <div className="md:hidden flex items-center gap-1 px-4 pb-2.5 overflow-x-auto text-xs font-semibold">
          <Link
            href="/"
            className="shrink-0 rounded-lg bg-slate-800 px-3 py-1.5 text-slate-200"
          >
            Дашборд
          </Link>
          <Link
            href="/places"
            className="shrink-0 rounded-lg bg-slate-800 px-3 py-1.5 text-slate-200"
          >
            Список
          </Link>
          <Link
            href="/places/new"
            className="shrink-0 rounded-lg bg-amber-500/20 text-amber-300 px-3 py-1.5"
          >
            + Место
          </Link>
          <Link
            href="/places/new?type=EVENT"
            className="shrink-0 rounded-lg bg-rose-500/20 text-rose-300 px-3 py-1.5"
          >
            + Ивент
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {children}
      </main>
    </div>
  );
}
