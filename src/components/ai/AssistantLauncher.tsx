"use client";

import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function AssistantLauncher() {
  const handleClick = () => {
    toast.info("Bechedaw Assistant chat will be available soon.");
  };

  return (
    <Button
      type="button"
      onClick={handleClick}
      aria-label="Open Bechedaw Assistant"
      className="fixed bottom-5 right-5 z-40 h-12 gap-2 rounded-full bg-[#0F766E] px-4 text-sm font-semibold text-white shadow-lg transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#115E59]"
    >
      <Sparkles className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
      <span className="hidden sm:inline">Bechedaw Assistant</span>
    </Button>
  );
}
