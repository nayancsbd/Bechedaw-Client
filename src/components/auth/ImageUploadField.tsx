"use client";

import { ImagePlus, Loader2, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api, ApiClientError } from "@/lib/api";
import { cn } from "@/lib/utils";

interface ImageUploadFieldProps {
  value?: string;
  onChange: (url: string) => void;
  endpoint?: "/api/upload/public" | "/api/upload";
  label?: string;
  helperText?: string;
  error?: string;
  rounded?: "lg" | "full";
  className?: string;
}

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export function ImageUploadField({
  value,
  onChange,
  endpoint = "/api/upload/public",
  label = "Upload Image",
  helperText = "JPEG, PNG, or WebP up to 5 MB.",
  error,
  rounded = "lg",
  className,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!ALLOWED_TYPES.has(file.type)) {
      toast.error("Please select a JPEG, PNG, or WebP image.");
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      toast.error("Image must be 5 MB or smaller.");
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const data = await api.upload<{ url: string }>(endpoint, formData, {
        auth: endpoint !== "/api/upload/public",
      });
      if (!data?.url) {
        throw new Error("Image host did not return a URL.");
      }
      onChange(data.url);
      toast.success("Image uploaded successfully.");
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Failed to upload image.",
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className={cn("space-y-2", className)}>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => void handleFileChange(e)}
        className="sr-only"
      />

      <div className="flex items-center gap-4">
        {value ? (
          <div className="relative shrink-0">
            <div
              className={cn(
                "relative h-20 w-20 overflow-hidden border border-[#E5E7EB] bg-[#F3F4F2]",
                rounded === "full" ? "rounded-full" : "rounded-lg",
              )}
            >
              <Image
                src={value}
                alt={label}
                fill
                sizes="80px"
                className="object-cover"
              />
            </div>
            <button
              type="button"
              onClick={() => onChange("")}
              aria-label="Remove uploaded image"
              className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#DC2626] text-white shadow-sm hover:bg-[#B91C1C]"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ) : null}

        <div className="flex flex-col gap-1">
          <Button
            type="button"
            variant="outline"
            disabled={isUploading}
            onClick={() => inputRef.current?.click()}
            className="h-9 w-fit rounded-lg border-[#E5E7EB] text-sm font-medium"
          >
            {isUploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-[#0F766E]" />
                Uploading...
              </>
            ) : (
              <>
                <ImagePlus className="h-4 w-4 text-[#0F766E]" />
                {value ? "Change Image" : label}
              </>
            )}
          </Button>
          <p className="text-xs text-[#6B7280]">{helperText}</p>
        </div>
      </div>

      {error ? (
        <p className="text-xs font-medium text-[#DC2626]">{error}</p>
      ) : null}
    </div>
  );
}
