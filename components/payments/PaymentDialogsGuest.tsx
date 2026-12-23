"use client";

import { useEffect, useState } from "react";
import { UploadCloud } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

export default function PaymentDialogsGuest({ guestPostId }: { guestPostId: string }) {
  const [files, setFiles] = useState<{
    payoneer?: File | null;
    crypto?: File | null;
    bank?: File | null;
  }>({});
  const [sending, setSending] = useState(false);
  const [openDialog, setOpenDialog] = useState<
    "payoneer" | "crypto" | "bank" | null
  >(null);

  const [successOpen, setSuccessOpen] = useState(false);

  const { user } = useAuth();


  useEffect(() => {
    if (successOpen) {
      const timer = setTimeout(() => {
        setSuccessOpen(false);
      }, 8000);

      return () => clearTimeout(timer);
    }
  }, [successOpen]);

  const handleUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "payoneer" | "crypto" | "bank"
  ) => {
    const file = e.target.files?.[0];

    if (file) {
      setFiles((prev) => ({
        ...prev,
        [type]: file,
      }));

      toast.success("Screenshot uploaded");
    }
  };

  const handleSend = async (
    type: "Payoneer" | "Crypto" | "Bank",
    file?: File | null
  ) => {
    try {

      if (!file) {
        return toast.error("Please attach the screenshot.")
      }

      setSending(true);

      const formData = new FormData();

      formData.append("paymentMethod", type);
      formData.append("guestPostId", guestPostId);
      formData.append("email", user?.email || "");
      formData.append("name", user?.user_metadata?.full_name?.[0] || "");

      if (file) {
        formData.append("screenshot", file);
      }

      const res = await fetch("/api/resend/send-guest-post-order-screenshot", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Failed");
      setOpenDialog(null);
      setSuccessOpen(true);
      toast.success("Payment confirmation sent successfully");
    } catch (error) {
      toast.error("Failed to send payment confirmation");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 mt-2 ">
      {/* PAYONEER */}
      <Dialog
        open={openDialog === "payoneer"}
        onOpenChange={(open) =>
          setOpenDialog(open ? "payoneer" : null)
        }
      >
        <DialogTrigger className="flex items-center justify-center gap-2 w-full h-11 cursor-pointer rounded-md hover:bg-black/5 border p-2 border-black/10 font-semibold">
          <img
            src="/logo/payoneer.svg"
            alt="Payoneer"
            className="w-auto h-7 "
          />
          Pay With Payoneer
        </DialogTrigger>

        <DialogContent className="sm:max-w-lg z-999">
          <DialogHeader>
            <DialogTitle className="flex gap-2 items-center">
              <img
                src="/logo/payoneer.svg"
                alt="Payoneer"
                className=" w-auto h-7"
              />
              Pay With Payoneer
            </DialogTitle>

            <DialogDescription>
              Use this Email to Pay:
              <span className="font-mono bg-gray-100 px-1 py-0.5 rounded ml-1">
                Shussain@zeestmedia.com
              </span>
            </DialogDescription>
          </DialogHeader>

          <div className="flex">
            <Input
              type="text"
              className="sm:w-full"
              value="Shussain@zeestmedia.com"
              readOnly
            />

            <Button
              variant="default"
              className="ml-2"
              onClick={() => {
                navigator.clipboard.writeText("info@zeestmedia.com");
                toast.success("Email copied to clipboard");
              }}
            >
              Copy
            </Button>
          </div>

          {/* Upload Section */}
          <div className="mt-5 border-2 border-dashed rounded-xl p-5 text-center bg-muted/30">
            <label className="cursor-pointer flex flex-col items-center gap-2">
              <UploadCloud className="w-10 h-10 text-muted-foreground" />

              <p className="font-medium">
                If the payment is successfull, then please attach the screenshot here.
              </p>

              <Input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleUpload(e, "payoneer")}
              />


            </label>

            {files.payoneer && (
              <p className="text-sm mt-3 text-green-600">
                {files.payoneer.name}
              </p>
            )}
          </div>

          <Button
            className="w-full mt-4"
            disabled={sending}
            onClick={() => handleSend("Payoneer", files.payoneer)}
          >
            {sending ? (
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Sending...
              </div>
            ) : (
              "Send Confirmation"
            )}
          </Button>
        </DialogContent>
      </Dialog>

      {/* CRYPTO */}
      <Dialog
        open={openDialog === "crypto"}
        onOpenChange={(open) =>
          setOpenDialog(open ? "crypto" : null)
        }
      >
        <DialogTrigger className="flex items-center justify-center gap-2 w-full h-11 cursor-pointer rounded-md bg-teal-300 hover:bg-teal-400 border p-2 border-black/10 font-semibold">
          <img
            src="/logo/trc20.svg"
            alt="TRC-20"
            className="w-auto h-full "
          />
          Pay In Crypto
        </DialogTrigger>

        <DialogContent className="sm:max-w-lg z-999">
          <DialogHeader>
            <DialogTitle className="flex gap-2 items-center">
              <img
                src="/logo/trc20.svg"
                alt="TRC-20"
                className="w-auto h-6 "
              />
              Pay With TRC-20
            </DialogTitle>

            <DialogDescription>
              Use this Address to Pay:
              <span className="font-mono bg-gray-100 px-1 py-0.5 rounded ml-1">
                TBpw5L6W67GRKHdxqsRjVocRZZqswRbScq
              </span>
            </DialogDescription>
          </DialogHeader>

          <div className="flex">
            <Input
              type="text"
              className="sm:w-full"
              value="TBpw5L6W67GRKHdxqsRjVocRZZqswRbScq"
              readOnly
            />

            <Button
              variant="outline"
              className="ml-2 bg-teal-300 hover:bg-teal-400"
              onClick={() => {
                navigator.clipboard.writeText(
                  "TBpw5L6W67GRKHdxqsRjVocRZZqswRbScq"
                );

                toast.success("Address copied to clipboard");
              }}
            >
              Copy
            </Button>
          </div>

          <div className="mt-5 border-2 border-dashed rounded-xl p-5 text-center bg-muted/30">
            <label className="cursor-pointer flex flex-col items-center gap-2">
              <UploadCloud className="w-10 h-10 text-muted-foreground" />

              <p className="font-medium">
                If the payment is successfull, then please attach the screenshot here.
              </p>

              <Input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleUpload(e, "crypto")}
              />

            </label>

            {files.crypto && (
              <p className="text-sm mt-3 text-green-600">
                {files.crypto.name}
              </p>
            )}
          </div>

          <Button
            className="w-full mt-4"
            disabled={sending}
            onClick={() => handleSend("Crypto", files.crypto)}
          >
            {sending ? (
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Sending...
              </div>
            ) : (
              "Send Confirmation"
            )}
          </Button>
        </DialogContent>
      </Dialog>

      {/* BANK */}
      <Dialog
        open={openDialog === "bank"}
        onOpenChange={(open) =>
          setOpenDialog(open ? "bank" : null)
        }
      >
        <DialogTrigger className="flex items-center justify-center gap-2 w-full h-11 cursor-pointer rounded-md bg-black/80 hover:bg-black/90 hover:text-white text-white">
          Pay With Bank
        </DialogTrigger>

        <DialogContent className="sm:max-w-lg z-999">
          <DialogHeader className="mb-2">
            <DialogTitle className="text-base">Pay With Bank</DialogTitle>
            <DialogDescription className="text-xs">
              We accept direct bank transfers for payments.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-2">
            <h4 className="text-sm font-semibold">
              Community Federal Savings Bank
            </h4>

            <div className="space-y-1.5">
              <div>
                <p className="text-xs text-gray-500 mb-0.5">Account Number</p>
                <div className="flex items-center gap-2">
                  <Input value="8115697994" readOnly className="h-8 text-sm" />
                  <Button size="sm" className="h-8 px-3 text-xs"
                    onClick={() => {
                      navigator.clipboard.writeText("8115697994");
                      toast.success("Account number copied");
                    }}
                  >
                    Copy
                  </Button>
                </div>
              </div>

              <div>
                <p className="text-xs text-gray-500 mb-0.5">Routing (ABA)</p>
                <div className="flex items-center gap-2">
                  <Input value="026073150" readOnly className="h-8 text-sm" />
                  <Button size="sm" className="h-8 px-3 text-xs"
                    onClick={() => {
                      navigator.clipboard.writeText("026073150");
                      toast.success("Routing copied");
                    }}
                  >
                    Copy
                  </Button>
                </div>
              </div>

              <div>
                <p className="text-xs text-gray-500 mb-0.5">Beneficiary Name</p>
                <span className="bg-gray-100 px-2 py-1 rounded text-sm block">
                  Zeest Media LLC
                </span>
              </div>

              <div>
                <p className="text-xs text-gray-500 mb-0.5">Bank address</p>
                <span className="bg-gray-100 px-2 py-1 rounded text-xs block">
                  810 Seventh Avenue, Suite 1115 New York, NY 10019, USA
                </span>
              </div>
            </div>
          </div>

          {/* Upload */}
          <div className="mt-3 border-2 border-dashed rounded-lg p-3 text-center bg-muted/30">
            <label className="cursor-pointer flex flex-col items-center gap-1">
              <UploadCloud className="w-6 h-6 text-muted-foreground" />
              <p className="text-xs font-medium">
                If the payment is successfull, then please attach the screenshot here.
              </p>
              <Input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleUpload(e, "bank")}
              />
            </label>

            {files.bank && (
              <p className="text-xs mt-1 text-green-600">
                {files.bank.name}
              </p>
            )}
          </div>

          <Button
            className="w-full mt-3 h-8 text-sm"
            disabled={sending}
            onClick={() => handleSend("Bank", files.bank)}
          >
            {sending ? (
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Sending...
              </div>
            ) : (
              "Send Confirmation"
            )}
          </Button>
        </DialogContent>
      </Dialog>

      <Dialog open={successOpen} onOpenChange={setSuccessOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Payment Submitted</DialogTitle>
            <DialogDescription className="text-sm">
              Payment screenshot submitted successfully.
              <br />
              Once payment is confirmed, we will contact you soon.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 flex justify-end">
            <Button onClick={() => {
              setSuccessOpen(false)
              window.location.href = "/dashboard"
            }}>
              Back to Dashboard
            </Button>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}