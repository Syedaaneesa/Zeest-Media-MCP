
"use client";

import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X, Copy, Check, ArrowRight, Snowflake } from "lucide-react";
import { DialogDescription } from "../ui/dialog";

interface ChristmasPopupProps {
    ctaHref?: string;
}

export default function ChristmasPopup({
    ctaHref = "/dashboard/sent-press-release/",
}: ChristmasPopupProps) {
    const [open, setOpen] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        const key = "zm-christmas-popup-shown";

        if (sessionStorage.getItem(key)) return;

        const show = () => {
            //   if (sessionStorage.getItem(key)) return;

            const timer = window.setTimeout(() => {
                setOpen(true);
                sessionStorage.setItem(key, "true");
            }, 1000);

            return timer;
        };

        let timer: number | undefined;

        if (document.readyState === "complete") {
            timer = show();
        } else {
            const handleLoad = () => {
                timer = show();
            };

            window.addEventListener("load", handleLoad, { once: true });

            return () => {
                window.removeEventListener("load", handleLoad);
                if (timer) window.clearTimeout(timer);
            };
        }

        return () => {
            if (timer) window.clearTimeout(timer);
        };
    }, []);

    const copyCoupon = async () => {
        try {
            await navigator.clipboard.writeText("ZMXMAS");
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            // Clipboard unavailable
        }
    };

    return (
        <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-9998 bg-black/60 backdrop-blur-sm christmas-overlay" />

                <Dialog.Content
                    onOpenAutoFocus={(e) => e.preventDefault()}
                    className="fixed z-9999 w-[calc(100%-28px)] max-w-162.5 rounded-4xl outline-none christmas-popup"
                    style={{
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                    }}
                >

                    <Dialog.Title className="DialogTitle"></Dialog.Title>
                    <DialogDescription></DialogDescription>
                    <div className="relative overflow-hidden rounded-4xl bg-[#D51232] px-6 pb-7 pt-9 shadow-[0_25px_80px_rgba(0,0,0,0.3)] sm:px-9 sm:pb-9 sm:pt-12">

                        {/* Christmas snowflake decoration */}
                        <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-between overflow-hidden px-3 text-white/65">
                            {Array.from({ length: 9 }).map((_, i) => (
                                <Snowflake
                                    key={i}
                                    size={i % 3 === 0 ? 27 : 19}
                                    className="christmas-snowflake"
                                    style={{
                                        marginTop: i % 2 === 0 ? "12px" : "25px",
                                        animationDelay: `${i * 0.3}s`,
                                    }}
                                />
                            ))}
                        </div>

                        {/* Close button */}
                        <Dialog.Close asChild>
                            <button
                                aria-label="Close popup"
                                className="absolute right-3 top-3 z-20 rounded-full bg-black/10 p-2 text-white transition hover:bg-black/20"
                            >
                                <X size={19} />
                            </button>
                        </Dialog.Close>

                        <div className="relative z-10 grid grid-cols-1 items-center gap-7 sm:grid-cols-[1fr_0.95fr] sm:gap-6">

                            {/* Left content */}
                            <div className="text-center sm:text-left">

                                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white">
                                    <span>🎄</span>
                                    Merry Christmas
                                </div>

                                <h2 className="font-serif text-[48px] font-medium leading-[0.95] tracking-tight text-white sm:text-[58px]">
                                    15% off
                                </h2>

                                <h3 className="mt-2 font-serif text-2xl text-white/95 sm:text-[24px]">
                                    A Christmas Gift For You!
                                </h3>

                                <p className="mt-4 max-w-72.5 text-sm leading-6 text-white/85 sm:text-[13px]">
                                    Celebrate the festive season! Enjoy an exclusive 15% discount
                                    on your next purchase with our special Christmas offer.
                                </p>
                            </div>

                            {/* Right coupon section */}
                            <div className="flex flex-col items-center gap-4">

                                <div className="w-full rounded-2xl border border-white/20 bg-white/10 p-4 text-center backdrop-blur-sm">

                                    <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/80">
                                        Your Exclusive Coupon
                                    </p>

                                    <div className="flex items-center justify-between gap-2 rounded-xl bg-white/15 px-4 py-3">
                                        <span className="font-mono text-[25px] font-bold tracking-[0.2em] text-white">
                                            ZMXMAS
                                        </span>

                                        <button
                                            onClick={copyCoupon}
                                            aria-label="Copy coupon code"
                                            className="rounded-lg bg-white/20 p-2 cursor-pointer text-white transition hover:bg-white/30"
                                        >
                                            {copied ? (
                                                <Check size={19} />
                                            ) : (
                                                <Copy size={19} />
                                            )}
                                        </button>
                                    </div>

                                    <p className="mt-2 text-[10px] text-white/70">
                                        {copied ? "Coupon copied successfully!" : "Click the icon to copy your code"}
                                    </p>
                                </div>

                                <a
                                    href={ctaHref}
                                    onClick={() => setOpen(false)}
                                    className="group flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-4 text-sm font-bold text-[#B80D2B] shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-[#FFF4E8]"
                                >
                                    CLAIM YOUR 15% OFF
                                    <ArrowRight
                                        size={17}
                                        className="transition-transform group-hover:translate-x-1"
                                    />
                                </a>

                                <p className="text-center text-[11px] font-medium tracking-wide text-white/75">
                                    ✨ Limited-Time Christmas Offer! ✨
                                </p>
                            </div>
                        </div>

                        {/* Bottom decoration */}
                        <div className="pointer-events-none absolute -bottom-12 -left-12 h-32 w-32 rounded-full border border-white/10" />
                        <div className="pointer-events-none absolute -bottom-16 -right-10 h-40 w-40 rounded-full border border-white/10" />

                    </div>
                </Dialog.Content>
            </Dialog.Portal>

            <style jsx global>{`
    @keyframes christmasFade {
        from {
            opacity: 0;
        }
        to {
            opacity: 1;
        }
    }

    @keyframes christmasScale {
        from {
            opacity: 0;
            scale: 0.94;
        }
        to {
            opacity: 1;
            scale: 1;
        }
    }

    .christmas-popup[data-state="open"] {
        animation: christmasScale 0.4s ease-out both;
    }

    .christmas-overlay[data-state="open"] {
        animation: christmasFade 0.3s ease-out;
    }

    @keyframes snowTwinkle {
        0%, 100% {
            opacity: 0.4;
            rotate: 0deg;
        }
        50% {
            opacity: 1;
            rotate: 25deg;
        }
    }

    .christmas-snowflake {
        animation: snowTwinkle 3s ease-in-out infinite;
    }

    @media (prefers-reduced-motion: reduce) {
        .christmas-snowflake,
        .christmas-popup,
        .christmas-overlay {
            animation: none !important;
        }
    }
`}</style>
        </Dialog.Root>
    );
}
