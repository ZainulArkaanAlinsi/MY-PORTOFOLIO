"use client";

import { useEffect } from "react";

// ZerNews's API runs on Render's free plan, which sleeps after 15 idle
// minutes and needs up to a minute to wake. Pinging it once when the
// portfolio opens means the server is usually awake by the time a visitor
// clicks the ZerNews demo or installs the APK. Waking only on real visits
// keeps the workspace's shared free instance hours for the other services.
const WAKE_URL = "https://zernews-api.onrender.com/up";

export function WakeDemoApi() {
  useEffect(() => {
    const ping = () => {
      // no-cors: the response is never read, the request alone wakes it.
      fetch(WAKE_URL, { mode: "no-cors", cache: "no-store" }).catch(() => {});
    };
    // Wait for the page to settle so the ping never competes with it.
    // Safari has no requestIdleCallback; fall back to a short timeout there.
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(ping, { timeout: 3000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(ping, 1500);
    return () => window.clearTimeout(id);
  }, []);

  return null;
}
