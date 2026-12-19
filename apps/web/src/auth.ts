import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma, loadRootEnv } from "@coolplaces/database";

loadRootEnv();

export function isWebGoogleConfigured(): boolean {
  const id = process.env.GOOGLE_CLIENT_ID?.trim();
  const secret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  return Boolean(
    id &&
      secret &&
      !id.startsWith("ваш_") &&
      !secret.startsWith("ваш_")
  );
}

export function isConfiguredAdminEmail(email?: string | null): boolean {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail || adminEmail === "your.account@gmail.com") return false;
  return Boolean(email && email.trim().toLowerCase() === adminEmail);
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  trustHost: true,
  secret:
    process.env.AUTH_SECRET ||
    "coolplaces-almaty-local-dev-secret-9f8e7d6c5b4a3210",
  session: {
    strategy: "database",
  },
  cookies: {
    sessionToken: {
      name: "coolplaces_web.session-token",
      options: { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production" },
    },
    callbackUrl: {
      name: "coolplaces_web.callback-url",
      options: { sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production" },
    },
    csrfToken: {
      name: "coolplaces_web.csrf-token",
      options: { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production" },
    },
    pkceCodeVerifier: {
      name: "coolplaces_web.pkce.code_verifier",
      options: { httpOnly: true, sameSite: "lax", path: "/", maxAge: 900, secure: process.env.NODE_ENV === "production" },
    },
    state: {
      name: "coolplaces_web.state",
      options: { httpOnly: true, sameSite: "lax", path: "/", maxAge: 900, secure: process.env.NODE_ENV === "production" },
    },
  },
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID || "unconfigured-google-client-id",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "unconfigured-google-client-secret",
    }),
  ],
  events: {
    async signIn({ user }) {
      if (user?.id && isConfiguredAdminEmail(user.email)) {
        await prisma.user
          .update({
            where: { id: user.id },
            data: { role: "ADMIN" },
          })
          .catch(() => undefined);
      }
    },
  },
  callbacks: {
    async session({ session, user }) {
      if (session.user && user) {
        session.user.id = user.id;
        (session.user as { role?: string }).role = isConfiguredAdminEmail(user.email)
          ? "ADMIN"
          : ((user as { role?: string }).role ?? "USER");
      }
      return session;
    },
  },
});
