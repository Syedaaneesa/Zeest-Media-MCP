"use client";

import { AdminPressProvider } from "@/context/AdminPressReleases";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { GuestPostProvider } from "@/context/GuestPosts";
import Loader from "@/components/globals/Loader";

const SALES_ALLOWED_PATH = "/admin/press-report";

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();

    // Re-validate on every path change too, not just on mount - a sales
    // user can otherwise navigate from the allowed report builder to
    // another /admin path client-side without this effect re-running.
    setLoading(true);
    setAuthorized(false);

    const checkAdmin = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/auth/login");
        return;
      }

      const role = user.app_metadata?.role;
      const isSuperAdmin = role === "super-admin";
      const isSales = role === "sales";

      if (!isSuperAdmin && !isSales) {
        router.replace("/dashboard");
        return;
      }

      if (isSales && !pathname?.startsWith(SALES_ALLOWED_PATH)) {
        router.replace(SALES_ALLOWED_PATH);
        return;
      }

      setAuthorized(true);
      setLoading(false);
    };

    checkAdmin();
  }, [router, pathname]);

  if (loading) {
    return (
      <Loader />
    );
  }

  if (!authorized) return null;

  return (
    <AdminPressProvider>
      <GuestPostProvider>
        {children}
      </GuestPostProvider>
    </AdminPressProvider>
  );
}