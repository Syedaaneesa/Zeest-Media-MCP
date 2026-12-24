
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";

const END_DATE = new Date("2026-12-30T23:59:59+05:00").getTime();

export default function NewYearPromoBar() {
  const [time, setTime] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const updateTimer = () => {
      const remaining = Math.max(0, END_DATE - Date.now());

      setTime({
        days: Math.floor(remaining / 86400000),
        hours: Math.floor((remaining / 3600000) % 24),
        minutes: Math.floor((remaining / 60000) % 60),
        seconds: Math.floor((remaining / 1000) % 60),
      });
    };

    updateTimer();
    const interval = window.setInterval(updateTimer, 1000);

    return () => window.clearInterval(interval);
  }, []);

  const format = (value: number) =>
    String(value).padStart(2, "0");

  if (!visible) return null;

  const countdown = [
    { value: time.days, label: "DAYS" },
    { value: time.hours, label: "HRS" },
    { value: time.minutes, label: "MIN" },
    { value: time.seconds, label: "SEC" },
  ];

  return (
    <div className="relative z-[100] h-[45px] min-h-[45px] max-h-[45px] w-full overflow-hidden bg-[#D51232] text-white">

      {/* Animated SVG decorations */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">

        {/* Snowflakes */}
        {/* <svg
          className="absolute left-[48%] top-2 h-7 w-7 animate-spin text-white/50"
          viewBox="0 0 40 40"
          fill="none"
        >
          <path
            d="M20 2V38M4 11L36 29M4 29L36 11"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg> */}

        <svg
          className="absolute right-[42%] top-2 h-5 w-5 animate-[spin_12s_linear_infinite_reverse] text-white/40"
          viewBox="0 0 40 40"
          fill="none"
        >
          <path
            d="M20 2V38M4 11L36 29M4 29L36 11"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>

        <span className="absolute left-[26%] top-1 animate-pulse text-sm text-[#FFE4A8]">
          ✦
        </span>

        <span className="absolute right-[24%] bottom-1 animate-pulse text-xs text-[#FFE4A8]">
          ✧
        </span>
      </div>

      {/* Main content */}
      <div className="relative z-10 mx-auto flex h-[45px] w-full max-w-[1720px] flex-nowrap items-center justify-between gap-3 px-3 sm:gap-4 sm:px-6">

        {/* Offer badge */}
        <div className="hidden md:flex h-[28px] shrink-0 items-center gap-2 rounded-full border border-[#FFE4A8]/50 bg-black/10 px-3">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-4 w-4 shrink-0 animate-[spin_9s_linear_infinite] text-[#FFE4A8]"
          >
            <path
              d="M12 2V22M2 12H22M5 5L19 19M19 5L5 19"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>

          <span className="whitespace-nowrap text-[9px] font-extrabold tracking-[.7px] sm:text-[10px]">
            CHRISTMAS DISCOUNT
          </span>
        </div>

        {/* Promotional message */}
        <div className="hidden sm:flex min-w-0 shrink items-center gap-1 whitespace-nowrap text-[11px] sm:text-xs">
          <strong className="font-extrabold sm:text-[13px]">
            Get <span className="text-[#FFE4A8]">15% OFF</span> your next order
          </strong>

          <span className="hidden text-[11px] text-white/75 xl:inline">
            Celebrate the season with ZM Newswire
          </span>
        </div>

        {/* Countdown */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">

          <span className="mr-1 hidden whitespace-nowrap text-[10px] font-extrabold tracking-wider text-white/80 sm:inline">
            ENDS IN
          </span>

          {countdown.map((item) => (
            <div
              key={item.label}
              className="flex h-[29px] min-w-[49px] items-center justify-center gap-1 rounded-lg border border-white/10 bg-black/20 px-1.5 sm:min-w-[58px] sm:px-2"
            >
              <strong className="font-mono text-[13px] font-extrabold tabular-nums sm:text-sm">
                {format(item.value)}
              </strong>

              <small className="text-[7px] font-bold text-white/75 sm:text-[8px]">
                {item.label}
              </small>
            </div>
          ))}
        </div>

        {/* CTA - Always horizontal */}
        <Link
          href="/dashboard/sent-press-release/"
          className="group inline-flex h-[32px] w-max shrink-0 flex-row flex-nowrap items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#FFE4A8] px-3 text-[10px] font-extrabold text-[#A20E2B] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-lg sm:px-4 sm:text-[11px]"
        >
          <span>See Offers</span>
          <ArrowRight
            size={14}
            className="block shrink-0 transition-transform group-hover:translate-x-1"
          />
        </Link>

        {/* Close */}
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label="Close promotion"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white/80 transition hover:bg-black/10 hover:text-white"
        >
          <X size={17} />
        </button>
      </div>
    </div>
  );
}
