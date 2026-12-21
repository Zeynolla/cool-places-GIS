"use client";

import { useState } from "react";
import { LogOut, ShieldCheck, X, KeyRound } from "lucide-react";
import {
  signInWithGoogleAction,
  signOutUserAction,
} from "@/app/actions/auth-actions";

export interface SessionUserView {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string;
}

export function UserAuthControl({
  user,
  googleConfigured,
  adminSiteUrl,
}: {
  user: SessionUserView | null;
  googleConfigured: boolean;
  adminSiteUrl: string;
}) {
  const [showSetupHint, setShowSetupHint] = useState(false);

  if (user) {
    return (
      <div className="flex items-center gap-2">
        {user.role === "ADMIN" && (
          <a
            href={adminSiteUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-full bg-slate-900 dark:bg-amber-500/20 dark:border dark:border-amber-400/35 px-2.5 py-1 text-xs font-semibold text-amber-300 hover:bg-slate-800 dark:hover:bg-amber-500/30 transition"
            title="Перейти на отдельный админ-сайт"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Админка
          </a>
        )}

        <div className="flex items-center gap-2 rounded-full bg-slate-100 dark:bg-slate-800 pl-1.5 pr-2.5 py-1 border border-slate-200 dark:border-slate-700">
          {user.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.image}
              alt={user.name || "User"}
              className="w-6 h-6 rounded-full object-cover"
            />
          ) : (
            <div className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">
              {(user.name || user.email || "U").slice(0, 1).toUpperCase()}
            </div>
          )}
          <span className="text-xs font-medium text-slate-800 dark:text-slate-100 max-w-[100px] truncate">
            {user.name || user.email}
          </span>
          <form action={signOutUserAction}>
            <button
              type="submit"
              className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition p-0.5"
              title="Выйти из аккаунта"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <>
      {googleConfigured ? (
        <form action={signInWithGoogleAction}>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100 shadow-xs border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
          >
            <GoogleLogo />
            Войти через Google
          </button>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setShowSetupHint(true)}
          className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100 shadow-xs border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
        >
          <GoogleLogo />
          Войти через Google
        </button>
      )}

      {showSetupHint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-xs p-4">
          <div className="relative w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setShowSetupHint(false)}
              className="absolute right-4 top-4 rounded-full p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2.5 text-slate-900 dark:text-slate-100">
              <div className="rounded-xl bg-amber-100 dark:bg-amber-500/20 p-2 text-amber-700 dark:text-amber-300">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-base">Подключите ключи Google OAuth</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">Регистрация через Google уже встроена в сайт</p>
              </div>
            </div>

            <div className="mt-4 space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <p>
                Откройте корневой файл <code className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded font-mono text-slate-800 dark:text-slate-200">.env</code> и укажите ваши параметры из Google Cloud Console:
              </p>
              <pre className="rounded-xl bg-slate-900 dark:bg-slate-950 text-slate-100 p-3 font-mono text-[11px] overflow-x-auto">
{`GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
ADMIN_EMAIL="ваш_аккаунт@gmail.com"`}
              </pre>
              <p>
                Redirect URIs в Google Cloud Console:
                <br />• <code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">http://localhost:3000/api/auth/callback/google</code>
                <br />• <code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">http://localhost:3001/api/auth/callback/google</code>
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowSetupHint(false)}
              className="mt-4 w-full rounded-xl bg-slate-900 dark:bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:hover:bg-indigo-500"
            >
              Понятно
            </button>
          </div>
        </div>
      )}
    </>
  );
}

function GoogleLogo() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" aria-hidden="true">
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
  );
}
