
import { Suspense } from "react";
import AdminDashboard from "@/components/admin/AdminPage";
import Loader from "@/components/globals/Loader";

export default function Page() {

  return (
    <Suspense
      fallback={
        <Loader />
      }
    >
      <AdminDashboard />
    </Suspense>
  );
}