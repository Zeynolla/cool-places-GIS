import { auth, isWebGoogleConfigured } from "@/auth";
import {
  getPublishedPlaces,
  getCuratedRoutes,
  getUserSavedPlaceIds,
} from "@/lib/queries";
import { GuideExplorer } from "@/components/guide/GuideExplorer";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [session, places, routes] = await Promise.all([
    auth(),
    getPublishedPlaces(),
    getCuratedRoutes(),
  ]);

  const savedIds = await getUserSavedPlaceIds(session?.user?.id);
  const googleConfigured = isWebGoogleConfigured();
  const adminSiteUrl =
    process.env.NEXT_PUBLIC_ADMIN_URL || "http://localhost:3001";

  const userView = session?.user?.id
    ? {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
        role: (session.user as { role?: string }).role ?? "USER",
      }
    : null;

  return (
    <GuideExplorer
      initialPlaces={places}
      routes={routes}
      initialSavedIds={savedIds}
      user={userView}
      googleConfigured={googleConfigured}
      adminSiteUrl={adminSiteUrl}
    />
  );
}
