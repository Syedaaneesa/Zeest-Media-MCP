"use client";

import Loader from "@/components/globals/Loader";
import { SidebarProvider } from "@/components/ui/sidebar";
import { GuestPostProvider } from "@/context/GuestPosts";
import { PressProvider } from "@/context/PressReleaseContext";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();

    const checkUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/auth/login");
      } else {
        setAuthorized(true);
      }

      setLoading(false);
    };

    checkUser();
  }, [router]);

  if (loading) {
    return (
      <Loader />
    );
  }

  if (!authorized) return null;

  return (
    <GuestPostProvider>
      <PressProvider>
        <SidebarProvider>{children}</SidebarProvider>
      </PressProvider>
    </GuestPostProvider>
  );
}