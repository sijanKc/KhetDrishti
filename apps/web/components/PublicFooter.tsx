import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { getHomeForRole } from "@/lib/roles";
import { getSession } from "@/lib/session";

async function SessionAwareFooter() {
  let dashboardHref: string | null = null;
  try {
    const session = await getSession();
    if (session) {
      dashboardHref = getHomeForRole(session.role);
    }
  } catch {
    dashboardHref = null;
  }

  return <Footer dashboardHref={dashboardHref} />;
}

// Wraps the session check in <Suspense> so public pages keep static shells under cacheComponents.
export function PublicFooter() {
  return (
    <Suspense fallback={<Footer dashboardHref={null} />}>
      <SessionAwareFooter />
    </Suspense>
  );
}
