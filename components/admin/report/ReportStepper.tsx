"use client";

import { motion } from "framer-motion";
import {
  Check,
  Eye,
  Images,
  ListFilter,
  Settings2,
  UploadCloud,
  type LucideIcon,
} from "lucide-react";

export type BuilderStep =
  | "upload"
  | "mapping"
  | "outlets"
  | "settings"
  | "preview";

export const REPORT_STEPS: { id: BuilderStep; label: string; icon: LucideIcon }[] = [
  { id: "upload", label: "Upload File", icon: UploadCloud },
  { id: "mapping", label: "Map Columns", icon: ListFilter },
  { id: "outlets", label: "Outlets & Screenshots", icon: Images },
  { id: "settings", label: "Cover Details", icon: Settings2 },
  { id: "preview", label: "Preview & Download", icon: Eye },
];

export default function ReportStepper({
  step,
  canJumpTo,
  onStepClick,
}: {
  step: BuilderStep;
  canJumpTo: (index: number) => boolean;
  onStepClick: (id: BuilderStep) => void;
}) {
  const activeIndex = REPORT_STEPS.findIndex((s) => s.id === step);
  const progressPercent =
    REPORT_STEPS.length > 1 ? (activeIndex / (REPORT_STEPS.length - 1)) * 100 : 0;

  return (
    <div className="max-w-7xl mx-auto px-6 pb-6">
      <div className="relative overflow-x-auto py-3">
        <div className="relative flex items-start min-w-max sm:min-w-0 sm:justify-between gap-6 sm:gap-2 px-1">
          {/* Track */}
          <div className="absolute top-5 left-5 right-5 h-0.5 -z-10">
            <div className="absolute inset-0 rounded-full bg-gray-100" />
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#D34586] to-[#1676BF]"
              initial={false}
              animate={{ width: `${progressPercent}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
            />
          </div>

          {REPORT_STEPS.map((s, i) => {
            const isDone = i < activeIndex;
            const isActive = i === activeIndex;
            const clickable = canJumpTo(i);
            const Icon = s.icon;

            return (
              <button
                key={s.id}
                type="button"
                onClick={() => clickable && onStepClick(s.id)}
                disabled={!clickable}
                className={`group flex flex-col items-center gap-2 shrink-0 w-24 sm:w-auto sm:flex-1 ${
                  clickable ? "cursor-pointer" : "cursor-not-allowed"
                }`}
              >
                <motion.span
                  initial={false}
                  animate={{
                    scale: isActive ? 1.12 : 1,
                  }}
                  transition={{ type: "spring", stiffness: 300, damping: 18 }}
                  className={`relative flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors
                    ${
                      isDone
                        ? "bg-[#0B163F] border-[#0B163F] text-white"
                        : isActive
                        ? "bg-white border-[#D34586] text-[#D34586] shadow-[0_0_0_4px_rgba(211,69,134,0.15)]"
                        : "bg-white border-gray-200 text-gray-300 group-hover:border-gray-300"
                    }`}
                >
                  {isDone ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Icon className="w-4 h-4" />
                  )}
                </motion.span>

                <span
                  className={`text-[11px] font-semibold text-center leading-tight
                    ${
                      isActive
                        ? "text-[#0B163F]"
                        : isDone
                        ? "text-[#1676BF]"
                        : "text-gray-400"
                    }`}
                >
                  {i + 1}. {s.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
