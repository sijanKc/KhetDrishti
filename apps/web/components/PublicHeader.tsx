import { Suspense } from "react";
import { Header } from "@/components/Header";
import { getHomeForRole } from "@/lib/roles";
import { getSession } from "@/lib/session";

async function SessionAwareHeader() {
  let dashboardHref: string | null = null;
  try {
    const session = await getSession();
    if (session) {
      dashboardHref = getHomeForRole(session.role);
    }
  } catch {
    dashboardHref = null;
  }

  return <Header dashboardHref={dashboardHref} />;
}

// Wraps the session check in <Suspense> so public pages keep static shells under cacheComponents.
export function PublicHeader() {
  return (
    <Suspense fallback={<Header dashboardHref={null} />}>
      <SessionAwareHeader />
    </Suspense>
  );
}
