import { redirect } from "next/navigation";
import { ShieldAlert, ShieldCheck, KeyRound, ExternalLink } from "lucide-react";
import { auth, isAdminGoogleConfigured, isStrictAdminEmail } from "@/auth";
import { adminSignInWithGoogleAction } from "@/app/actions/admin-actions";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const [session, sp] = await Promise.all([auth(), searchParams]);

  if (session?.user?.email && isStrictAdminEmail(session.user.email)) {
    redirect("/");
  }

  const configured = isAdminGoogleConfigured();
  const errorCode = sp?.error;
  const publicWebUrl =
    process.env.NEXT_PUBLIC_WEB_URL || "http://localhost:3000";

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
      <div className="w-full max-w-md rounded-3xl bg-slate-900 border border-slate-800 p-7 text-white shadow-2xl space-y-5">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 font-black text-base flex items-center justify-center">
            CP
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-extrabold tracking-tight">
                CoolPlaces<span className="text-amber-400">Admin</span>
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                <ShieldCheck className="w-3 h-3" />
                Private Site
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Отдельный админ-сайт управления местами и ивентами Алматы
            </p>
          </div>
        </div>

        {errorCode && (
          <div className="rounded-2xl bg-rose-500/15 border border-rose-500/40 p-4 flex items-start gap-3 text-xs text-rose-200">
            <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-rose-100">
                Доступ запрещён (403 Forbidden)
              </p>
              <p className="mt-0.5 text-rose-200/90">
                Вход на админ-сайт разрешён исключительно Google-аккаунту владельца, указанному в переменной <code>ADMIN_EMAIL</code>.
              </p>
            </div>
          </div>
        )}

        {configured ? (
          <div className="space-y-4">
            <p className="text-xs text-slate-300 leading-relaxed">
              Авторизуйтесь через ваш Google-аккаунт администратора. Посторонние Google-аккаунты автоматически блокируются на сервере.
            </p>

            <form action={adminSignInWithGoogleAction}>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2.5 rounded-2xl bg-white py-3 px-4 text-sm font-bold text-slate-900 hover:bg-slate-100 transition shadow-md"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.13-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                  />
                </svg>
                Войти через Google (Владелец)
              </button>
            </form>
          </div>
        ) : (
          <div className="rounded-2xl bg-amber-500/10 border border-amber-400/30 p-4 space-y-3 text-xs">
            <div className="flex items-center gap-2 font-bold text-amber-300">
              <KeyRound className="w-4 h-4" />
              Заполните ваш Google-аккаунт в .env
            </div>
            <p className="text-slate-300 leading-relaxed">
              Чтобы защитить админ-панель строго под ваш аккаунт, укажите ключи Google OAuth и ваш email в корневом файле <code>.env</code>:
            </p>
            <pre className="rounded-xl bg-slate-950 border border-slate-800 p-3 font-mono text-[11px] text-slate-200 overflow-x-auto">
{`GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
ADMIN_EMAIL="ваш_аккаунт@gmail.com"`}
            </pre>
            <p className="text-[11px] text-slate-400">
              Callback URL для Google Cloud Console:
              <br />
              <code className="text-amber-200">
                http://localhost:3001/api/auth/callback/google
              </code>
            </p>
          </div>
        )}

        <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>Порт админки: 3001</span>
          <a
            href={publicWebUrl}
            className="inline-flex items-center gap-1 text-amber-300 hover:underline"
          >
            Перейти на публичный сайт
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
