"use client";

import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import { useState } from "react";
import { toast } from "sonner";
import PaymentDialogs from "./PaymentDialogs";

interface PayPalProps {
  amount: number;
  pressReleaseId: string;
  onSuccess?: (paypalCaptureId: string) => void;
  onError?: (error: any) => void;
  coupon?: string;
}

export default function PayPalButtonsComponent({
  amount,
  pressReleaseId,
  onSuccess,
  onError,
  coupon,
}: PayPalProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  return (
    <div className="w-full flex items-center justify-center">

      <div className="w-full max-w-md mt-6 relative z-20">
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
            createOrder={async (_, actions) => {
              return actions.order.create({
                intent: "CAPTURE",
                purchase_units: [
                  {
                    reference_id: pressReleaseId,
                    description: `Press Release #${pressReleaseId}`,
                    amount: {
                      currency_code: "USD",
                      value: amount.toFixed(2),
                    },
                  },
                ],
              });
            }}
            onApprove={async (data, actions) => {
              setIsProcessing(true);
              try {
                if (!actions.order) {
                  throw new Error("PayPal actions are not available");
                }
                const details = await actions.order.capture();
                const res = await fetch(`/api/press-release/${pressReleaseId}`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    paypalOrderId: data.orderID,
                    paypalCaptureId: details.id,
                    status: "pending",
                    paid: true,
                    paid_amount: amount,
                    coupon: coupon?.toLowerCase().trim() || null,
                  }),
                });

                const result = await res.json();

                if (res.ok && result.success && details.id) {
                  onSuccess?.(details.id);
                } else {
                  onError?.(result.error || "Failed to update payment status");
                }
              } catch (error) {
                console.error("Capture error:", error);
                onError?.(error);
              } finally {
                setIsProcessing(false);
              }
            }}
            onError={(err) => {
              console.error("PayPal Error:", err);
              onError?.(err);
            }}
            onCancel={() => {
              toast.info?.("Payment cancelled by user");
            }}
          />
        </PayPalScriptProvider>
{/* 
        <div className="flex flex-col gap-3 mt-2">
          <Dialog>
            <DialogTrigger className="flex items-center justify-center gap-2 w-full h-11 cursor-pointer rounded-md hover:bg-black/5 border p-2 border-black/10 font-semibold">
              <img src="/logo/payoneer.svg" alt="Payoneer" className="w-auto h-7 " /> Pay With Payoneer
            </DialogTrigger>
            <DialogContent className="h-52 overflow-hidden ">
              <DialogHeader>
                <DialogTitle className="flex gap-2 items-center">              <img src="/logo/payoneer.svg" alt="Payoneer" className=" w-auto h-7" />
                  Pay With Payoneer</DialogTitle>
                <DialogDescription>
                  Use this Email to Pay: <span className="font-mono bg-gray-100 px-1 py-0.5 rounded">info@zeestmedia.com</span>
                </DialogDescription>

              </DialogHeader>
              <div className="h-full w-full flex ">
                <Input type="text" className="sm:w-full" value="info@zeestmedia.com" readOnly />
                <Button variant="default" className="ml-2" onClick={() => {
                  navigator.clipboard.writeText("info@zeestmedia.com");
                  toast.success?.("Email copied to clipboard");
                }}>
                  Copy
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog>
            <DialogTrigger className="flex items-center justify-center gap-2 w-full h-11 cursor-pointer rounded-md bg-teal-300 hover:bg-teal-400 border p-2 border-black/10 font-semibold">
              <img src="/logo/trc20.svg" alt="TRC-20" className="w-auto h-full " /> Pay In Crypto
            </DialogTrigger>
            <DialogContent className="h-52 overflow-hidden">
              <DialogHeader>
                <DialogTitle className="flex gap-2 items-center"><img src="/logo/trc20.svg" alt="TRC-20" className="w-auto h-6 " /> Pay With TRC-20</DialogTitle>
                <DialogDescription>
                  Use this Address to Pay: <span className="font-mono bg-gray-100 px-1 py-0.5 rounded">TBpw5L6W67GRKHdxqsRjVocRZZqswRbScq</span>
                </DialogDescription>
              </DialogHeader>
              <div className="flex">
                <Input type="text" className="sm:w-full" value="TBpw5L6W67GRKHdxqsRjVocRZZqswRbScq" readOnly />
                <Button variant="outline" className="ml-2 bg-teal-300 hover:bg-teal-400" onClick={() => {
                  navigator.clipboard.writeText("TBpw5L6W67GRKHdxqsRjVocRZZqswRbScq");
                  toast.success?.("Address copied to clipboard");
                }}>
                  Copy
                </Button>
              </div>
            </DialogContent>
          </Dialog>


          <Dialog>
            <DialogTrigger className="flex items-center justify-center gap-2 w-full h-11 cursor-pointer rounded-md bg-black/80 hover:bg-black/90 hover:text-white text-white " >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-bank" viewBox="0 0 16 16">
                <path d="m8 0 6.61 3h.89a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5H15v7a.5.5 0 0 1 .485.38l.5 2a.498.498 0 0 1-.485.62H.5a.498.498 0 0 1-.485-.62l.5-2A.5.5 0 0 1 1 13V6H.5a.5.5 0 0 1-.5-.5v-2A.5.5 0 0 1 .5 3h.89zM3.777 3h8.447L8 1zM2 6v7h1V6zm2 0v7h2.5V6zm3.5 0v7h1V6zm2 0v7H12V6zM13 6v7h1V6zm2-1V4H1v1zm-.39 9H1.39l-.25 1h13.72z" />
              </svg> Pay With Bank
            </DialogTrigger>
            <DialogContent className="min-h-52">
              <DialogHeader>
                <DialogTitle className="flex gap-2 items-center"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-bank" viewBox="0 0 16 16">
                  <path d="m8 0 6.61 3h.89a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5H15v7a.5.5 0 0 1 .485.38l.5 2a.498.498 0 0 1-.485.62H.5a.498.498 0 0 1-.485-.62l.5-2A.5.5 0 0 1 1 13V6H.5a.5.5 0 0 1-.5-.5v-2A.5.5 0 0 1 .5 3h.89zM3.777 3h8.447L8 1zM2 6v7h1V6zm2 0v7h2.5V6zm3.5 0v7h1V6zm2 0v7H12V6zM13 6v7h1V6zm2-1V4H1v1zm-.39 9H1.39l-.25 1h13.72z" />
                </svg> Pay With Bank</DialogTitle>
                <DialogDescription>
                  We accept direct bank transfers for payments.
                </DialogDescription>
              </DialogHeader>

              <div className="flex flex-col gap-2">
                <h4 className="text-lg font-semibold">Community Federal Savings Bank</h4>

                <div>
                  <p className="text-sm text-gray-500 mb-1">Account Number</p>
                  <div  className="flex items-center gap-2">

                  <Input type="text" className="sm:w-full" value="8115697994" readOnly />
                        <Button variant={"default"} className="ml-2" onClick={() => {
                          navigator.clipboard.writeText("8115697994");
                          toast.success?.("Account number copied to clipboard");
                        }}>
                  Copy
                </Button>
                  </div>
                </div>
                <div className="relative">
                  <p className="text-sm text-gray-500 mb-1">Routing (ABA)</p>
                  <div  className="flex items-center gap-2">

                  <Input type="text" className="sm:w-full" value="026073150" readOnly />
                   <Button variant={"default"} className="ml-2" onClick={() => {
                          navigator.clipboard.writeText("026073150");
                          toast.success?.("Routing number copied to clipboard");
                        }}>
                  Copy
                </Button>
                  </div>
                </div>
                <div className="relative">
                  <p className="text-sm text-gray-500 mb-1">Beneficiary Name</p>
                  <span className=" bg-gray-100 px-1 py-0.5 rounded">Zeest Media LLC</span>
                </div>
              </div>
              <div className="relative">
                <p className="text-sm text-gray-500 mb-1">Bank address</p>
                <span className=" bg-gray-100 px-1 py-0.5 rounded">810 Seventh Avenue, Suite 1115 New York, NY 10019, USA</span>
              </div>
            </DialogContent>
          </Dialog>
        </div> */}
<PaymentDialogs pressId={pressReleaseId} />
      </div>

    </div>

  );
}