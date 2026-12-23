"use client";
import Loader from "@/components/globals/Loader";
import PaymentStatus from "@/components/paymentstatus/PaymentStatus";
import { Suspense } from "react";

export default function Page() {

  return (
      <Suspense fallback={<Loader />}>
      <PaymentStatus />
      </Suspense>
  );
}