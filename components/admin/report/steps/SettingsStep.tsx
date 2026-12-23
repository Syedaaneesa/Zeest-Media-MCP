"use client";

import { useRef, useState } from "react";
import { Loader2, UploadCloud } from "lucide-react";
import { ReportSettings } from "@/lib/reportTypes";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export default function SettingsStep({
  settings,
  onChange,
  onUploadHero,
  autoReach,
  autoPlacements,
}: {
  settings: ReportSettings;
  onChange: (patch: Partial<ReportSettings>) => void;
  onUploadHero: (file: File) => Promise<string>;
  autoReach: number | null;
  autoPlacements: number;
}) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleHeroUpload = async (file: File) => {
    setUploading(true);
    try {
      const url = await onUploadHero(file);
      onChange({ heroImageUrl: url });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="space-y-4">
        <div>
          <Label className="mb-1.5 block">Issuer</Label>
          <Input
            value={settings.issuerName}
            onChange={(e) => onChange({ issuerName: e.target.value })}
            placeholder="Company name"
          />
        </div>

        <div>
          <Label className="mb-1.5 block">Media Contact</Label>
          <Input
            value={settings.mediaContactName}
            onChange={(e) => onChange({ mediaContactName: e.target.value })}
            placeholder="Contact name"
          />
        </div>

        <div>
          <Label className="mb-1.5 block">Website</Label>
          <Input
            value={settings.website}
            onChange={(e) => onChange({ website: e.target.value })}
            placeholder="https://example.com"
          />
        </div>

        <div>
          <Label className="mb-1.5 block">Published Date</Label>
          <Input
            value={settings.publishedDate}
            onChange={(e) => onChange({ publishedDate: e.target.value })}
            placeholder="Aug 3rd, 2026"
          />
        </div>

        <div>
          <Label className="mb-1.5 block">Headline</Label>
          <Textarea
            value={settings.headline}
            onChange={(e) => onChange({ headline: e.target.value })}
            rows={3}
          />
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <Label className="mb-1.5 block">Hero Image</Label>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleHeroUpload(file);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="relative w-full h-40 rounded-xl border border-dashed border-gray-200 hover:border-[#1676BF] bg-gray-50 overflow-hidden flex items-center justify-center"
          >
            {uploading ? (
              <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
            ) : settings.heroImageUrl ? (
              <img
                src={"/api/images?url="+settings.heroImageUrl}
                alt="Hero"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-gray-400">
                <UploadCloud className="w-6 h-6" />
                <span className="text-xs">Click to upload cover image</span>
              </div>
            )}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="mb-1.5 block">Total Potential Reach</Label>
            <Input
              type="number"
              value={settings.totalReach ?? ""}
              placeholder={autoReach !== null ? String(autoReach) : "e.g. 150000000"}
              onChange={(e) =>
                onChange({
                  totalReach: e.target.value ? Number(e.target.value) : null,
                })
              }
            />
            {autoReach !== null && (
              <p className="text-[11px] text-gray-400 mt-1">
                Auto-calculated from Potential Views: {autoReach.toLocaleString()}
              </p>
            )}
          </div>

          <div>
            <Label className="mb-1.5 block">Total Placements</Label>
            <Input
              type="number"
              value={settings.totalPlacements ?? ""}
              placeholder={String(autoPlacements)}
              onChange={(e) =>
                onChange({
                  totalPlacements: e.target.value
                    ? Number(e.target.value)
                    : null,
                })
              }
            />
            <p className="text-[11px] text-gray-400 mt-1">
              Defaults to the outlet count: {autoPlacements}
            </p>
          </div>
        </div>

        <div>
          <Label className="mb-1.5 block">Full Screenshot Pages</Label>
          <Input
            type="number"
            min={0}
            max={autoPlacements}
            value={settings.screenshotPageLimit}
            onChange={(e) =>
              onChange({
                screenshotPageLimit: e.target.value
                  ? Math.max(0, Number(e.target.value))
                  : 0,
              })
            }
          />
          <p className="text-[11px] text-gray-400 mt-1">
            Only the first {settings.screenshotPageLimit} outlet
            {settings.screenshotPageLimit === 1 ? "" : "s"} (in the order set on the
            previous step) get a full page with their screenshot &mdash; the rest are
            listed as links only, same as the example report.
          </p>
        </div>
      </div>
    </div>
  );
}
