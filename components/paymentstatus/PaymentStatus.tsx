"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Download, Loader } from "lucide-react";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function PaymentStatus() {
  const [status, setStatus] = useState("Checking payment...");
  const [invoiceBody, setInvoiceBody] = useState<string | null>(null);

  const searchParams = useSearchParams();
  const { user } = useAuth();

  const id = searchParams.get("id");
  const email = searchParams.get("email");
  const name =
    searchParams.get("name") ||
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0] ||
    "Customer";

  const title = searchParams.get("title");
  const publishTime = searchParams.get("publishTime");
  const coupon = searchParams.get("coupon");

  const paypalCaptureId = searchParams.get("paypal_capture_id");


  const handleFreeOrder = async () => {
    try {
      setStatus("Completing your order...");

      if (!coupon) {
        return toast.error("Invalid coupon code.");
      }

      const res = await axios.patch(`/api/press-release/${id}`, {
        paid: true,
        paid_amount: 0,
        status: "pending",
        coupon: coupon || null,
      });

      const data = res.data.data;

      const invoiceHTML = `
<div style="font-family: Arial, sans-serif; background:#f6f9fc; padding:40px;">
  <div style="max-width:700px; margin:auto; background:#ffffff; border-radius:12px; padding:30px; box-shadow:0 10px 30px rgba(0,0,0,0.08);">

    <!-- Header -->
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:30px;">
      <div>
        <h2 style="margin:0; color:#111;">Invoice</h2>
        <p style="margin:5px 0; color:#666;">#${id}</p>
      </div>

            <div>
        <h2 style="margin:0; color:#111;">Amount</h2>
        <p style="margin:5px 0; color:#666;">$${Number(data.paid_amount).toFixed(2)}</p>
      </div>

      <div style="text-align:right;">
        <p style="margin:0; font-weight:bold; color:#16a34a;">PAID</p>
        <p style="margin:5px 0; color:#888; font-size:12px;">
          ${new Date().toLocaleDateString()}
        </p>
      </div>
    </div>

    <!-- Customer Info -->
    <div style="margin-bottom:25px;">
      <p style="margin:0; font-weight:bold;">Billed To:</p>
      <p style="margin:4px 0;">${name}</p>
      <p style="margin:4px 0; color:#555;">${email || user?.email}</p>
    </div>

    <!-- Table -->
    <table style="width:100%; border-collapse:collapse; margin-bottom:25px;">
      <thead>
        <tr style="background:#f1f5f9; text-align:left;">
          <th style="padding:12px; font-size:13px;">Item</th>
          <th style="padding:12px; font-size:13px;">Details</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="padding:12px; border-bottom:1px solid #eee;">Press Title</td>
          <td style="padding:12px; border-bottom:1px solid #eee;">${title}</td>
        </tr>
        <tr>
          <td style="padding:12px; border-bottom:1px solid #eee;">Publish Time</td>
          <td style="padding:12px; border-bottom:1px solid #eee;">${publishTime}</td>
        </tr>
        <tr>
          <td style="padding:12px;">Payment</td>
          <td style="padding:12px;">Paid By Coupon</td>
        </tr>
      </tbody>
    </table>

    <!-- Summary -->
    <div style="display:flex; justify-content:flex-end; margin-bottom:20px;">
      <div style="width:250px;">
        <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
          <span style="color:#555;">Status</span>
          <span style="font-weight:bold; color:#16a34a;">Paid</span>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <div style="border-top:1px solid #eee; padding-top:15px; text-align:center;">
      <p style="font-size:12px; color:#888;">
        Thank you for your business 🙌
      </p>
    </div>

  </div>
</div>
`;
      setInvoiceBody(invoiceHTML);

      if (email || user?.email) {
        await axios.post("/api/resend/send-press-release", {
          name,
          email: email || user?.email || "",
          pressId: data.id,
          pressLink: `${process.env.NEXT_PUBLIC_BASE_URL}/press-release?id=${data.id}`,
          paymentId: coupon ? `COUPON-${coupon}` : "FREE_ORDER",
          pressTitle: title || "Your Press Release",
          publishTime: publishTime || "instant",
        });
      }

      setStatus("Order completed successfully!");
      toast.success("Order completed with 100% discount!");
    } catch (err) {
      console.error(err);
      setStatus("Failed to complete order.");
      toast.error("Something went wrong.");
    }
  };

  const handlePayPalOrder = async (captureId: string) => {
    try {


      const res = await axios.get(`/api/press-release/${id}`);

      const data = res.data.data;

      setStatus("Payment successful!");


      const invoiceHTML = `
<div style="font-family: Arial, sans-serif; background:#f6f9fc; padding:40px;">
  <div style="max-width:700px; margin:auto; background:#ffffff; border-radius:12px; padding:30px; box-shadow:0 10px 30px rgba(0,0,0,0.08);">

    <!-- Header -->
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:30px;">
      <div>
        <h2 style="margin:0; color:#111;">Invoice</h2>
        <p style="margin:5px 0; color:#666;">#${captureId}</p>
      </div>

            <div>
        <h2 style="margin:0; color:#111;">Amount</h2>
        <p style="margin:5px 0; color:#666;">$${Number(data.paid_amount).toFixed(2)}</p>
      </div>

      <div style="text-align:right;">
        <p style="margin:0; font-weight:bold; color:#16a34a;">PAID</p>
        <p style="margin:5px 0; color:#888; font-size:12px;">
          ${new Date().toLocaleDateString()}
        </p>
      </div>
    </div>

    <!-- Customer Info -->
    <div style="margin-bottom:25px;">
      <p style="margin:0; font-weight:bold;">Billed To:</p>
      <p style="margin:4px 0;">${name}</p>
      <p style="margin:4px 0; color:#555;">${email || user?.email}</p>
    </div>

    <!-- Table -->
    <table style="width:100%; border-collapse:collapse; margin-bottom:25px;">
      <thead>
        <tr style="background:#f1f5f9; text-align:left;">
          <th style="padding:12px; font-size:13px;">Item</th>
          <th style="padding:12px; font-size:13px;">Details</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="padding:12px; border-bottom:1px solid #eee;">Press Title</td>
          <td style="padding:12px; border-bottom:1px solid #eee;">${title}</td>
        </tr>
        <tr>
          <td style="padding:12px; border-bottom:1px solid #eee;">Publish Time</td>
          <td style="padding:12px; border-bottom:1px solid #eee;">${publishTime}</td>
        </tr>
        <tr>
          <td style="padding:12px;">Payment ID</td>
          <td style="padding:12px;">${captureId}</td>
        </tr>
      </tbody>
    </table>

    <!-- Summary -->
    <div style="display:flex; justify-content:flex-end; margin-bottom:20px;">
      <div style="width:250px;">
        <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
          <span style="color:#555;">Status</span>
          <span style="font-weight:bold; color:#16a34a;">Paid</span>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <div style="border-top:1px solid #eee; padding-top:15px; text-align:center;">
      <p style="font-size:12px; color:#888;">
        Thank you for your business 🙌
      </p>
    </div>

  </div>
</div>
`;
      setInvoiceBody(invoiceHTML);


      if (email || user?.email) {
        await axios.post("/api/resend/send-press-release", {
          name,
          email: email || user?.email || "",
          pressId: data.id,
          pressLink: `${process.env.NEXT_PUBLIC_BASE_URL}/press-release?id=${data.id}`,
          paymentId: captureId,
          pressTitle: title || "Your Press Release",
          publishTime: publishTime || "instant",
        });
      }

      setStatus("Your press release has been submitted successfully!");

      toast.success("Payment successful!");
    } catch (err) {
      console.error(err);
      toast.error("Post-payment processing failed.");
    }
  };

  useEffect(() => {

    if (!id) return;
    if (!paypalCaptureId || paypalCaptureId === "") {
      handleFreeOrder();
      return;
    }

    if (paypalCaptureId) {
      handlePayPalOrder(paypalCaptureId);
      return;
    }
  }, [paypalCaptureId, id]);

  const createPdfByNewWindow = () => {
    if (!invoiceBody) {
      return toast.error("Invoice not found");
    }

    const newWindow = window.open("", "_blank");
    if (!newWindow) return;

    newWindow.document.open();
    newWindow.document.write(`
        <html>
          <head>
            <title>Invoice</title>
          </head>
          <body>
            ${invoiceBody}
          </body>
        </html>
        `);
    newWindow.document.close();

    setTimeout(() => {
      newWindow.focus();
      newWindow.print();
      newWindow.close();
    }, 300);
  };

  const isSuccess =
    status.toLowerCase().includes("successful") ||
    status.toLowerCase().includes("completed");

  return (
    <div className="w-full h-screen flex items-center justify-center">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Payment Status</CardTitle>
          <CardDescription>{status}</CardDescription>

          <CardAction>
            {isSuccess && <CheckCircle2 color="green" />}
          </CardAction>
        </CardHeader>

        <CardContent>
          {id && (
            <p className="mt-4 text-gray-500">
              Press Release ID: {id}
            </p>
          )}
        </CardContent>

        <CardFooter className="flex-col gap-2">
          {isSuccess ? (
            <div className="flex items-center justify-center gap-2.5">
              {invoiceBody || !coupon ? (
                <Button onClick={createPdfByNewWindow}>
                  <Download />
                  Download Invoice
                </Button>
              ) : <Loader className="animate-spin self-center" />}

              <Button
                onClick={() =>
                  (window.location.href = "/dashboard")
                }
              >
                Back to Dashboard
              </Button>
            </div>
          ) : (
            <Loader className="animate-spin self-center" />
          )}
        </CardFooter>
      </Card>
    </div>
  );
}