"use client";

import { History } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Per-row tool: open the scholar's attendance history. */
export function ScholarHistoryButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="size-7 shrink-0"
      aria-label="View history"
      title="View history"
      onClick={onClick}
    >
      <History className="size-4" />
    </Button>
  );
}
