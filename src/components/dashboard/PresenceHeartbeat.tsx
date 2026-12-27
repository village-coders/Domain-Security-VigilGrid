"use client";

import { useEffect } from "react";

export function PresenceHeartbeat() {
  useEffect(() => {
    let active = true;

    async function ping() {
      if (!active || document.visibilityState === "hidden") return;
      try {
        await fetch("/api/presence/ping", { method: "POST" });
      } catch {
        // ignore network blips
      }
    }

    ping();
    const interval = setInterval(ping, 30_000);
    const onFocus = () => ping();
    window.addEventListener("focus", onFocus);

    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  return null;
}
