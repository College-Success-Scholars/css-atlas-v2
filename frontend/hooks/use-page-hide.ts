/**
 * @file use-page-hide.ts
 * @module frontend/hooks
 *
 * Calls `onHide` when the page is hidden or unloaded: the last reliable moment
 * to send data with navigator.sendBeacon. Pass a stable function.
 */
"use client";

import { useEffect } from "react";

export function usePageHide(onHide: () => void): void {
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") onHide();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onHide);
    };
  }, [onHide]);
}
