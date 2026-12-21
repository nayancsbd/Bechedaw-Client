"use client";

import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Loader2,
  X,
} from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api, ApiClientError } from "@/lib/api";
import { cn } from "@/lib/utils";

interface MultiImageUploadProps {
  value: string[];
  onChange: (urls: string[]) => void;
  max?: number;
  disabled?: boolean;
  error?: string;
}

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export function MultiImageUpload({
  value,
  onChange,
  max = 6,
  disabled = false,
  error,
}: MultiImageUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadingCount, setUploadingCount] = useState(0);

  const remaining = Math.max(0, max - value.length);

  const handleFilesSelected = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const fileList = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (fileList.length === 0) return;

    if (remaining === 0) {
      toast.error(`Maximum ${max} images allowed.`);
      return;
    }

    const validFiles: File[] = [];
    for (const file of fileList) {
      if (!ALLOWED_TYPES.has(file.type)) {
        toast.error(`"${file.name}" must be JPEG, PNG, or WebP.`);
        continue;
      }
      if (file.size > MAX_SIZE_BYTES) {
        toast.error(`"${file.name}" exceeds the 5 MB size limit.`);
        continue;
      }
      if (validFiles.length >= remaining) {
        toast.info(`Only ${max} images are allowed per listing.`);
        break;
      }
      validFiles.push(file);
    }

    if (validFiles.length === 0) return;

    setIsUploading(true);
    setUploadingCount(validFiles.length);
    const uploadedUrls: string[] = [];
    let failedCount = 0;

    for (const file of validFiles) {
      try {
        const formData = new FormData();
        formData.append("image", file);
        const data = await api.upload<{ url: string }>("/api/upload", formData);
        if (data?.url) {
          uploadedUrls.push(data.url);
        } else {
          failedCount += 1;
        }
      } catch (err) {
        failedCount += 1;
        const message =
          err instanceof ApiClientError
            ? err.message
            : `Failed to upload "${file.name}".`;
        toast.error(message);
      } finally {
        setUploadingCount((prev) => Math.max(0, prev - 1));
      }
    }

    if (uploadedUrls.length > 0) {
      onChange([...value, ...uploadedUrls]);
      toast.success(
        `${uploadedUrls.length} ${uploadedUrls.length === 1 ? "image" : "images"} uploaded.`,
      );
    } else if (failedCount > 0) {
      toast.error("No images could be uploaded. Please try again.");
    }

    setIsUploading(false);
    setUploadingCount(0);
  };

  const handleRemove = (index: number) => {
    if (disabled || isUploading) return;
    onChange(value.filter((_, idx) => idx !== index));
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    if (disabled || isUploading) return;
    const target = index + direction;
    if (target < 0 || target >= value.length) return;
    const next = [...value];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        disabled={disabled || isUploading || remaining === 0}
        onChange={(e) => void handleFilesSelected(e)}
        className="sr-only"
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={disabled || isUploading || remaining === 0}
          onClick={() => inputRef.current?.click()}
          className="h-9 rounded-lg border-[#E5E7EB] bg-white px-4 text-sm font-semibold text-[#1F2937] hover:bg-[#F3F4F2]"
        >
          {isUploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-[#0F766E]" />
              Uploading ({uploadingCount} left)...
            </>
          ) : (
            <>
              <ImagePlus className="h-4 w-4 text-[#0F766E]" />
              Add Images
            </>
          )}
        </Button>

        <span className="text-xs font-medium text-[#6B7280]">
          {value.length} / {max} uploaded · JPEG, PNG, WebP up to 5 MB
        </span>
      </div>

      {value.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {value.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="group relative overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F3F4F2]"
            >
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src={url}
                  alt={`Listing photo ${idx + 1}`}
                  fill
                  sizes="(max-width: 640px) 50vw, 220px"
                  className="object-cover"
                />
                {idx === 0 ? (
                  <span className="absolute left-2 top-2 rounded-full bg-[#F59E0B] px-2 py-0.5 text-[10px] font-bold text-[#1F2937] shadow-sm">
                    Cover
                  </span>
                ) : null}
                <button
                  type="button"
                  disabled={disabled || isUploading}
                  onClick={() => handleRemove(idx)}
                  aria-label={`Remove photo ${idx + 1}`}
                  className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#DC2626] text-white shadow-sm transition-opacity hover:bg-[#B91C1C]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex items-center justify-between border-t border-[#E5E7EB] bg-white px-2 py-1.5">
                <button
                  type="button"
                  disabled={disabled || isUploading || idx === 0}
                  onClick={() => handleMove(idx, -1)}
                  aria-label={`Move photo ${idx + 1} left`}
                  className={cn(
                    "inline-flex h-6 w-6 items-center justify-center rounded-md border border-[#E5E7EB] text-[#1F2937] hover:bg-[#F3F4F2]",
                    idx === 0 && "cursor-not-allowed opacity-35",
                  )}
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="text-[11px] font-medium text-[#6B7280]">
                  #{idx + 1}
                </span>
                <button
                  type="button"
                  disabled={disabled || isUploading || idx === value.length - 1}
                  onClick={() => handleMove(idx, 1)}
                  aria-label={`Move photo ${idx + 1} right`}
                  className={cn(
                    "inline-flex h-6 w-6 items-center justify-center rounded-md border border-[#E5E7EB] text-[#1F2937] hover:bg-[#F3F4F2]",
                    idx === value.length - 1 && "cursor-not-allowed opacity-35",
                  )}
                >
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled || isUploading}
          onClick={() => inputRef.current?.click()}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#E5E7EB] bg-[#FAFAF7] px-6 py-10 text-center transition-colors hover:border-[#0F766E]/50 hover:bg-[#CCFBF1]/20"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#CCFBF1] text-[#0F766E]">
            <ImagePlus className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="text-sm font-semibold text-[#1F2937]">
            Click to upload 1–6 listing photos
          </p>
          <p className="text-xs text-[#6B7280]">
            The first photo will be used as the cover image.
          </p>
        </button>
      )}

      {error ? (
        <p className="text-xs font-medium text-[#DC2626]" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
