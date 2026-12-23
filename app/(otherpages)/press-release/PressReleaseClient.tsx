"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
// import PressContent from "@/components/dashboard/PressContent";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import PressContentClient from "@/components/dashboard/PressContentClient";
import Loader from "@/components/globals/Loader";

export default function PressReleaseClient() {
  const searchParams = useSearchParams();
  const press_id = searchParams.get("id") || "";

  const [loading, setLoading] = useState(true);
  const [pressRelease, setPressRelease] = useState<any>(null);
  const [error, setError] = useState<any>(null);

  // const router = useRouter();

  useEffect(() => {
    if (!press_id) return; 

    let isMounted = true; 
    const supabase = getSupabaseBrowserClient();

    const fetchData = async () => {
      try {
        // const { data: sessionData } = await supabase.auth.getSession();

        if (!isMounted) return;

        // if (!sessionData?.session) {
        //   router.replace(
        //     `/auth/login?redirect=/dashboard/press-release/${press_id}`
        //   );
        //   return;
        // }

        // const user = sessionData.session.user;

        const { data, error } = await supabase
          .from("press_release")
          .select("*")
          .eq("id", press_id)
          .single();

        if (!isMounted) return;

        if (error) {
          setError(error);
          setLoading(false);
          return;
        }

        // if (data.user_id !== user.id && user.app_metadata?.role !== "super-admin") {
        //   router.replace("/dashboard");
        //   return;
        // }

        setPressRelease(data);
        setLoading(false);
      } catch (err: any) {
        if (err.name === "AbortError") return; 
        console.error(err);
      }
    };

    fetchData();

    return () => {
      isMounted = false; 
    };
  }, [press_id]); 
 

  if (loading) {
    return (
      <Loader />
    );
  }

  return (

    <div className="min-h-screen mt-20">
      {!error && pressRelease && (
        <PressContentClient pressRelease={pressRelease} error={error} />
      )}

      {error && (
        <div className="text-center py-20">
          <h1 className="text-3xl font-bold mb-4">
            Press Release Not Found
          </h1>
          <p className="text-gray-500">
            The press release you are looking for does not exist or has been removed.
          </p>
        </div>
      )}
    </div>
  );
}
