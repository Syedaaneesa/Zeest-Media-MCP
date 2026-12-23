"use client";

import { Suspense } from "react";
import PaymentStatus from "./PaymentStatus";

export default function Page() {

  return (
    <Suspense fallback={<div className="w-full min-h-screen flex items-center justify-center">
      <div className="w-16 h-16 rounded-full border-4 border-[#D34586]/20 border-t-[#D34586] mb-4 animate-spin flex items-center justify-center" /></div>}>
      <PaymentStatus />
    </Suspense>
  );
}