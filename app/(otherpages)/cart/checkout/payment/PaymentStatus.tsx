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
import { useCart } from "@/context/Cart";
import { useAuth } from "@/context/AuthContext";

export default function PaymentStatus() {
  const [status, setStatus] = useState("Checking payment...");
  const [invoiceBody, setInvoiceBody] = useState<string | null>(null);

  const searchParams = useSearchParams();
  const { user } = useAuth();
  const id = searchParams.get("id");
  const email = searchParams.get("email");
  const name = searchParams.get("name") || "Dear User";
  const paypalCaptureId = searchParams.get("paypal_capture_id");
  const coupon = searchParams.get("coupon");

  const { setCart } = useCart();

  const handleFreeOrder = async () => {
    try {
      setStatus("Completing your data...");

            if (!coupon) {
        return toast.error("Invalid coupon code.");
      }


      const order = await axios.patch(`/api/guest-posts/order`,{
        orderId: id,
        paid: true,
        paid_amount: 0,
        coupon: coupon || null,
        status: 'pending',
      });

      const data = order.data.data;

      setCart([]);
      const invoiceHTML = `
<div style="font-family: Arial, sans-serif; background:#f6f9fc; padding:40px;">
  <div style="max-width:800px; margin:auto; background:#ffffff; border-radius:12px; padding:30px; box-shadow:0 10px 30px rgba(0,0,0,0.08);">

    <!-- Header -->
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:30px;">
      <div>
        <h2 style="margin:0; color:#111827;">Invoice</h2>
        <p style="margin:5px 0; color:#6b7280;">
          Order ID: ${data.id}
        </p>
      </div>

      <div style="text-align:right;">
        <p style="margin:0; font-size:14px; font-weight:bold; color:#16a34a;">
          ${data.paid ? "PAID" : "UNPAID"}
        </p>
        <p style="margin:5px 0; color:#9ca3af; font-size:12px;">
          ${new Date(data.created_at).toLocaleDateString()}
        </p>
      </div>
    </div>

    <!-- Billing -->
    <div style="margin-bottom:30px;">
      <p style="margin:0; font-weight:bold; color:#111827;">Invoice Details</p>
      <p style="margin:6px 0; color:#4b5563;">
        PayPal Order ID: ${data.paypal_order_id || "Paid via Coupon"}
      </p>
      <p style="margin:6px 0; color:#4b5563;">
        Capture ID: ${data.capture_id || "Paid via Coupon"}
      </p>
      <p style="margin:6px 0; color:#4b5563;">
        Status: ${data.status}
      </p>
    </div>

    <!-- Table -->
    <table style="width:100%; border-collapse:collapse; margin-bottom:30px;">
      <thead>
        <tr style="background:#f3f4f6;">
          <th style="padding:12px; text-align:left; border-bottom:1px solid #e5e7eb;">Website</th>
          <th style="padding:12px; text-align:left; border-bottom:1px solid #e5e7eb;">Category</th>
          <th style="padding:12px; text-align:left; border-bottom:1px solid #e5e7eb;">TAT</th>
          <th style="padding:12px; text-align:right; border-bottom:1px solid #e5e7eb;">Price</th>
        </tr>
      </thead>
<tbody>
  ${data.websites
          .map(
            (website: any) => `
        <tr>
          <td style="padding:12px; border-bottom:1px solid #f1f5f9;">
            <div style="font-weight:600;">${website.websiteName}</div>
            <div style="font-size:12px; color:#6b7280;">
              <a href="${website.url}" target="_blank" style="color:#2563eb; text-decoration:none;">
                ${website.url}
              </a>
            </div>
          </td>

          <td style="padding:12px; border-bottom:1px solid #f1f5f9;">
            ${website.categories?.name || "-"}
          </td>

          <td style="padding:12px; border-bottom:1px solid #f1f5f9;">
            ${website.tat}
          </td>

          <td style="padding:12px; text-align:right; border-bottom:1px solid #f1f5f9;">
            $${website.price}
          </td>
        </tr>

      
      `
          )
          .join("")}
</tbody>

    <!-- Total -->
    <div style="display:flex; justify-content:flex-end; margin-bottom:25px;">
      <div style="width:280px;">
        <div style="display:flex; justify-content:space-between; padding:8px 0;">
          <span style="color:#6b7280;">Subtotal</span>
          <span>$${data.total}</span>
        </div>

        <div style="display:flex; justify-content:space-between; padding:8px 0;">
          <span style="color:#6b7280;">Coupon Discount</span>
          <span>$${data.total}</span>
        </div>

        <div style="display:flex; justify-content:space-between; padding:12px 0; border-top:1px solid #e5e7eb; font-size:18px; font-weight:bold;">
          <span>Total Paid</span>
          <span style="color:#16a34a;">$${data.paid_amount}</span>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <div style="text-align:center; border-top:1px solid #e5e7eb; padding-top:20px;">
      <p style="font-size:13px; color:#9ca3af;">
        Thank you for your business 🙌
      </p>
    </div>

  </div>
</div>
`;

      setInvoiceBody(invoiceHTML);
      
      if (email) {
        await axios.post("/api/resend/send-guest-post", {
          name,
          email,
          orderId: data.id,
          websites: data.websites,
          total: data.total,
          coupon: coupon || null,
          paid_amount: data.paid_amount,
          paid: true,
          paymentId: coupon ? `COUPON-${coupon}` : "FREE_ORDER",
        });
      }

      setStatus("Order completed successfully!");
      toast.success("Order completed with 100% discount!");
    } catch (err) {
      console.error(err);
      setStatus("Failed to complete data.");
      toast.error("Something went wrong.");
    }
  };

  const handlePayPalOrder = async (captureId: string) => {
    try {
      setStatus("Payment successful!");

      const order = await axios.get(`/api/guest-posts/order/${id}`);

      const data = order.data.data;

      setCart([]);

      const invoiceHTML = `
<div style="font-family: Arial, sans-serif; background:#f6f9fc; padding:40px;">
  <div style="max-width:800px; margin:auto; background:#ffffff; border-radius:12px; padding:30px; box-shadow:0 10px 30px rgba(0,0,0,0.08);">

    <!-- Header -->
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:30px;">
      <div>
        <h2 style="margin:0; color:#111827;">Invoice</h2>
        <p style="margin:5px 0; color:#6b7280;">
          Order ID: ${data.id}
        </p>
      </div>

      <div style="text-align:right;">
        <p style="margin:0; font-size:14px; font-weight:bold; color:#16a34a;">
          ${data.paid ? "PAID" : "UNPAID"}
        </p>
        <p style="margin:5px 0; color:#9ca3af; font-size:12px;">
          ${new Date(data.created_at).toLocaleDateString()}
        </p>
      </div>
    </div>

    <!-- Billing -->
    <div style="margin-bottom:30px;">
      <p style="margin:0; font-weight:bold; color:#111827;">Invoice Details</p>
      <p style="margin:6px 0; color:#4b5563;">
        PayPal Order ID: ${data.paypal_order_id}
      </p>
      <p style="margin:6px 0; color:#4b5563;">
        Capture ID: ${data.capture_id}
      </p>
      <p style="margin:6px 0; color:#4b5563;">
        Status: ${data.status}
      </p>
    </div>

    <!-- Table -->
    <table style="width:100%; border-collapse:collapse; margin-bottom:30px;">
      <thead>
        <tr style="background:#f3f4f6;">
          <th style="padding:12px; text-align:left; border-bottom:1px solid #e5e7eb;">Website</th>
          <th style="padding:12px; text-align:left; border-bottom:1px solid #e5e7eb;">Category</th>
          <th style="padding:12px; text-align:left; border-bottom:1px solid #e5e7eb;">TAT</th>
          <th style="padding:12px; text-align:right; border-bottom:1px solid #e5e7eb;">Price</th>
        </tr>
      </thead>
<tbody>
  ${data.websites
          .map(
            (website: any) => `
        <tr>
          <td style="padding:12px; border-bottom:1px solid #f1f5f9;">
            <div style="font-weight:600;">${website.websiteName}</div>
            <div style="font-size:12px; color:#6b7280;">
              <a href="${website.url}" target="_blank" style="color:#2563eb; text-decoration:none;">
                ${website.url}
              </a>
            </div>
          </td>

          <td style="padding:12px; border-bottom:1px solid #f1f5f9;">
            ${website.categories?.name || "-"}
          </td>

          <td style="padding:12px; border-bottom:1px solid #f1f5f9;">
            ${website.tat}
          </td>

          <td style="padding:12px; text-align:right; border-bottom:1px solid #f1f5f9;">
            $${website.price}
          </td>
        </tr>

      `
          )
          .join("")}
</tbody>

    <!-- Total -->
    <div style="display:flex; justify-content:flex-end; margin-bottom:25px;">
      <div style="width:280px;">
        <div style="display:flex; justify-content:space-between; padding:8px 0;">
          <span style="color:#6b7280;">Subtotal</span>
          <span>$${data.total}</span>
        </div>

        <div style="display:flex; justify-content:space-between; padding:8px 0;">
          <span style="color:#6b7280;">Coupon Discount</span>
          <span>$${Number(data.total) - Number(data.paid_amount)}</span>
        </div>

        <div style="display:flex; justify-content:space-between; padding:12px 0; border-top:1px solid #e5e7eb; font-size:18px; font-weight:bold;">
          <span>Total Paid</span>
          <span style="color:#16a34a;">$${data.paid_amount}</span>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <div style="text-align:center; border-top:1px solid #e5e7eb; padding-top:20px;">
      <p style="font-size:13px; color:#9ca3af;">
        Thank you for your business 🙌
      </p>
    </div>

  </div>
</div>
`;

      setInvoiceBody(invoiceHTML);

      // Email
      if (email || user?.email) {
        await axios.post("/api/resend/send-guest-post", {
          name,
          email: email || user?.email || "",
          orderId: data.id,
          websites: data.websites,
          total: data.total,
          paid: true,
          paymentId: captureId,
          coupon: coupon || null,
          paid_amount: data.paid_amount,
        });
      }

      toast.success("Payment successful!");
    } catch (err) {
      console.error(err);
      toast.error("Post-payment processing failed.");
    }
  };

  useEffect(() => {

    console.log(paypalCaptureId, id);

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
            <p className="mt-4 text-gray-500">Order ID: {id}</p>
          )}
        </CardContent>

        <CardFooter className="flex-col gap-2">
          {isSuccess ? (
            <div className="flex items-center justify-center gap-2.5">
              {invoiceBody ? (
                <Button onClick={createPdfByNewWindow}>
                  <Download />
                  Download Invoice
                </Button>
              ) : (
                <div className="flex"><Loader className="animate-spin" /> loading invoice...</div>
              )}

              <Button
                onClick={() =>
                (window.location.href =
                  "/dashboard/guest-posts?tab=guestposting")
                }
              >
                Back to Dashboard
              </Button>
            </div>
          ) : (
            <Loader className="animate-spin" />
          )}
        </CardFooter>
      </Card>
    </div>
  );
}