import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma, loadRootEnv } from "@coolplaces/database";

loadRootEnv();

export function isAdminGoogleConfigured(): boolean {
  const id = process.env.GOOGLE_CLIENT_ID?.trim();
  const secret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const adminEmail = process.env.ADMIN_EMAIL?.trim();
  return Boolean(
    id &&
      secret &&
      adminEmail &&
      !id.startsWith("ваш_") &&
      !secret.startsWith("ваш_") &&
      adminEmail !== "your.account@gmail.com"
  );
}

export function isStrictAdminEmail(email?: string | null): boolean {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail || adminEmail === "your.account@gmail.com") {
    return false;
  }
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
  pages: {
    signIn: "/login",
    error: "/login",
  },
  cookies: {
    sessionToken: {
      name: "coolplaces_admin.session-token",
      options: { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production" },
    },
    callbackUrl: {
      name: "coolplaces_admin.callback-url",
      options: { sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production" },
    },
    csrfToken: {
      name: "coolplaces_admin.csrf-token",
      options: { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production" },
    },
    pkceCodeVerifier: {
      name: "coolplaces_admin.pkce.code_verifier",
      options: { httpOnly: true, sameSite: "lax", path: "/", maxAge: 900, secure: process.env.NODE_ENV === "production" },
    },
    state: {
      name: "coolplaces_admin.state",
      options: { httpOnly: true, sameSite: "lax", path: "/", maxAge: 900, secure: process.env.NODE_ENV === "production" },
    },
  },
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID || "unconfigured-google-client-id",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "unconfigured-google-client-secret",
    }),
  ],
  callbacks: {
    async signIn({ user, profile }) {
      const candidateEmail = profile?.email ?? user?.email;
      const emailVerified =
        profile && "email_verified" in profile
          ? Boolean(profile.email_verified)
          : true;

      if (!emailVerified || !isStrictAdminEmail(candidateEmail)) {
        return "/login?error=AccessDenied";
      }
      return true;
    },
    async session({ session, user }) {
      if (!user?.email || !isStrictAdminEmail(user.email)) {
        return { ...session, user: undefined };
      }
      if (session.user) {
        session.user.id = user.id;
        (session.user as { role?: string }).role = "ADMIN";
      }
      return session;
    },
  },
  events: {
    async signIn({ user }) {
      if (user?.id && isStrictAdminEmail(user.email)) {
        await prisma.user
          .update({
            where: { id: user.id },
            data: { role: "ADMIN" },
          })
          .catch(() => undefined);
      }
    },
  },
});
