import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { Backdrop } from "@/components/backdrop";
import { SiteHeader } from "@/components/site-header";
import { supabase } from "@/integrations/supabase/client";

// Client-only gate: the session lives in the browser, so the server cannot check it.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  return (
    <div className="relative isolate min-h-screen bg-background">
      <Backdrop />
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <Outlet />
      </main>
    </div>
  );
}
