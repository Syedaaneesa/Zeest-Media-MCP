"use client";

import { useState } from "react";
import { FileText, Loader } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export default function ReportRequestButton({
  pressReleaseId,
  clientEmail,
  pressReleaseUrl,
}: {
  pressReleaseId: string;
  clientEmail: string;
  pressReleaseUrl: string;
}) {
  const [sendingReport, setSendingReport] = useState(false);

  const handleSendRequestEmail = async () => {
    if (sendingReport) return;
    setSendingReport(true);

    try {
      const response = await fetch("/api/request-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientEmail,
          pressReleaseId,
          pressReleaseUrl,
        }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed to send request");
      }

      toast.success("Report request sent successfully!");
    } catch (error) {
      console.error("Report request failed:", error);
      toast.error(error instanceof Error ? error.message : "Failed to send request");
    } finally {
      setSendingReport(false);
    }
  };

  return (
    <Button
      type="button"
      className="bg-[#D34586] hover:bg-[#D34586]/90 text-white cursor-pointer px-3 py-3 text-md"
      onClick={handleSendRequestEmail}
      disabled={sendingReport}
    >
      {sendingReport ? <Loader className="animate-spin" /> : <FileText />}
      Request Report
    </Button>
  );
}
