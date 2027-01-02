"use client";

import { useEffect } from "react";

export default function HistoryGuard() {
  useEffect(() => {
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) location.reload();
    };
    const hide = (event: PageTransitionEvent) => {
      if (event.persisted) document.getElementById("owner-report")?.setAttribute("hidden", "");
    };
    window.addEventListener("pagehide", hide);
    window.addEventListener("pageshow", restore);
    return () => {
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("pageshow", restore);
    };
  }, []);
  return null;
}
