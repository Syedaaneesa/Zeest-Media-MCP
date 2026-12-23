"use client";

import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import { useState } from "react";
import { toast } from "sonner";
import PaymentDialogsGuest from "./PaymentDialogsGuest";

interface PayPalProps {
  amount: number;
  orderId: string;
  onSuccess?: (id: string) => void;
  onError?: (error: any) => void;
  coupon?: string;
}

export default function PayPalGuestPostButtons({
  amount,
  orderId,
  onSuccess,
  onError,
  coupon,
}: PayPalProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  return (
    <div className="mt-6 relative z-20">
      <PayPalScriptProvider
        options={{
          clientId: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID!,
          currency: "USD",
          intent: "capture",
        }}
      >
        <PayPalButtons
          style={{
            layout: "vertical",
            color: "gold",
            shape: "rect",
            label: "pay",
          }}

          // 1. Create PayPal Order
          createOrder={async (_, actions) => {
            return actions.order.create({
              intent: "CAPTURE",
              purchase_units: [
                {
                  reference_id: orderId,
                  description: `Guest Post Order #${orderId}`,
                  amount: {
                    currency_code: "USD",
                    value: amount.toFixed(2),
                  },
                },
              ],
            });
          }}

          // 2. On Approve (Capture Payment)
          onApprove={async (data, actions) => {
            setIsProcessing(true);

            try {
              if (!actions.order) {
                throw new Error("PayPal actions not available");
              }

              const details = await actions.order.capture();

              // 3. Update your backend (mark order as paid)
              const res = await fetch("/api/guest-posts/order", {
                method: "PATCH",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  orderId: orderId,
                  paid: true,
                  paid_amount: amount,
                  paypalOrderId: data.orderID,
                  captureId: details.id,
                  coupon: coupon?.toLowerCase().trim() || null,
                }),
              });

              const result = await res.json();

              if (res.ok && result.success && details.id) {
                toast.success("Payment successful!");
                onSuccess?.(details.id);
              } else {
                throw new Error(result.error || "Failed to update payment");
              }
            } catch (error: any) {
              console.error("PayPal capture error:", error);
              toast.error(error.message || "Payment failed");
              onError?.(error);
            } finally {
              setIsProcessing(false);
            }
          }}

          // 3. Handle Errors
          onError={(err) => {
            console.error("PayPal Error:", err);
            toast.error("Something went wrong with PayPal.");
            onError?.(err);
          }}

          // 4. Handle Cancel
          onCancel={() => {
            toast.info("Payment cancelled");
          }}

          disabled={isProcessing}
        />
      </PayPalScriptProvider>
      
<PaymentDialogsGuest guestPostId={orderId} />

    </div>
  );
}