import { redirect } from "next/navigation";
import { auth, isStrictAdminEmail } from "@/auth";

export async function requireAdminPageSession() {
  const session = await auth();
  const email = session?.user?.email;

  if (!email || !isStrictAdminEmail(email)) {
    redirect("/login");
  }

  return session;
}

export async function assertAdminApiSession() {
  const session = await auth();
  const email = session?.user?.email;

  if (!email || !isStrictAdminEmail(email)) {
    throw new Error("FORBIDDEN_ADMIN_ONLY");
  }

  return session;
}
